import limits from '../../../../shared/limits.json' with {type: 'json'};
import {createDiagnostics} from './diagnostics.mjs';

export function errorCode(error, fallback = 'chatFailed') {
    return /^[a-z][A-Za-z0-9]{0,59}$/.test(error?.message || '') ? error.message : fallback;
}

export function stopConversation(active, discard = false) {
    const controller = active.current;
    if (discard) active.current = null;
    controller?.abort();
    if (active.current === controller) active.current = null;
}

export async function runConversation({message, selection, history, lastResults, context, pending = [], themeId, executeCommand, signal,
    diagnostics = createDiagnostics(), checkTheme = () => {}, selectionCurrent = () => true, fetchImpl = fetch, onTurn = () => {}}) {
    signal?.throwIfAborted();
    const payload = {
        ...(selection ? {selection} : {
            message,
            history: history.slice(-limits.historyTurns),
            last_results: lastResults.map(({id, title}) => ({id, title}))
        }),
        ...context,
        theme_id: themeId,
        pending: pending.map(item => item.id ? item : {goal: item.goal, target: item.target, query: item.query})
    };
    const timeout = AbortSignal.timeout(70000);
    const start = performance.now();
    let response;
    let json;
    try {
        response = await fetchImpl('/assistant-api/v1/chat', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', ...diagnostics.headers()},
            body: JSON.stringify(payload),
            redirect: 'error',
            signal: signal ? AbortSignal.any([signal, timeout]) : timeout
        });
        json = await response.json();
    } catch {
        signal?.throwIfAborted();
        throw new Error(timeout.aborted ? 'chatTimeout' : 'assistantUnavailable');
    } finally {
        diagnostics.record('chat.request', {status: response?.status, duration_ms: performance.now() - start,
            history_count: payload.history?.length ?? 0});
    }
    if (json?.debug) diagnostics.record('chat.backend', {details: json.debug});
    signal?.throwIfAborted();
    if (!response.ok) throw new Error(typeof json?.detail === 'string' ? json.detail : 'chatFailed');
    if (!Array.isArray(json?.results)) throw new Error('invalidModelResponse');
    checkTheme();

    const obsolete = new Set();
    const results = json.results.map(record => {
        if (record.uses_selection && !selectionCurrent()) {
            if (record.pending_id) obsolete.add(record.pending_id);
            return {intent: record.intent, error: 'invalidSelection'};
        }
        return {...record, outcome: null};
    });
    const turn = {results, reply: json.reply, pending: json.pending?.filter(item => !obsolete.has(item.id))};
    const interrupted = () => {
        if (!results.some(result => result.outcome)) return;
        // Publish the known outcomes before a new turn can read the pending state.
        onTurn({...turn, results: results.map(result => result.command && !result.outcome && !result.error ?
            {...result, error: 'cancelled'} : {...result})});
    };
    signal?.addEventListener('abort', interrupted, {once: true});
    let stopped;
    try {
        for (const result of results) {
            const {command} = result;
            if (!command || result.error) continue;
            if (stopped) {
                result.error = stopped;
            } else {
                const commandStart = performance.now();
                try {
                    signal?.throwIfAborted();
                    checkTheme();
                    const outcome = await executeCommand(command, result.data);
                    signal?.throwIfAborted();
                    checkTheme();
                    if (!outcome || (command.type === 'add_layer' && !outcome.enabled) ||
                        (command.type === 'hide_layer' && outcome.hidden !== true) ||
                        (command.type === 'remove_layer' && outcome.removed !== true)) {
                        throw new Error('mapActionFailed');
                    }
                    result.outcome = outcome;
                } catch (error) {
                    result.error = signal?.aborted ? 'cancelled' : errorCode(error, 'mapActionFailed');
                    if (result.error === 'themeChanged' || result.error === 'cancelled') stopped = result.error;
                }
                diagnostics.record('map.command', {command: command.type, intent: result.intent,
                    duration_ms: performance.now() - commandStart, error: result.error});
            }
        }
        if (!signal?.aborted) onTurn(turn);
        return turn;
    } finally {
        signal?.removeEventListener('abort', interrupted);
    }
}

export function submitConversation(active, controller, options, commit) {
    return runConversation({...options, signal: controller.signal, onTurn: response => {
        if (active.current !== controller) return;
        if (!controller.signal.aborted) options.checkTheme();
        commit(response);
    }});
}
