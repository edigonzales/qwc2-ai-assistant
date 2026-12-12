import limits from '../../../../shared/limits.json' with {type: 'json'};
import {createDiagnostics} from './diagnostics.mjs';

export function errorCode(error, fallback = 'chatFailed') {
    return /^[a-z][A-Za-z0-9]{0,59}$/.test(error?.message || '') ? error.message : fallback;
}

export async function runConversation({message, selection, history, lastResults, pending = [], themeId, executeCommand, signal,
    diagnostics = createDiagnostics(), checkTheme = () => {}, fetchImpl = fetch}) {
    signal?.throwIfAborted();
    const payload = {
        ...(selection ? {selection} : {
            message,
            history: history.slice(-limits.historyTurns),
            last_results: lastResults.map(({id, title}) => ({id, title}))
        }),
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

    const results = [];
    let stopped;
    for (const record of json.results) {
        const result = {...record, outcome: null};
        if (record.command && stopped && !record.error) {
            result.error = stopped;
        } else if (record.command && !record.error) {
            const commandStart = performance.now();
            try {
                signal?.throwIfAborted();
                checkTheme();
                const outcome = await executeCommand(record.command);
                signal?.throwIfAborted();
                checkTheme();
                if (!outcome || (record.command.type === 'add_layer' && !outcome.enabled) ||
                    (record.command.type === 'remove_layer' && outcome.removed !== true)) {
                    throw new Error('mapActionFailed');
                }
                result.outcome = outcome;
            } catch (error) {
                // Keep the results already returned for this turn, including earlier confirmations.
                result.error = signal?.aborted ? 'cancelled' : errorCode(error, 'mapActionFailed');
                if (result.error === 'themeChanged' || result.error === 'cancelled') stopped = result.error;
            }
            diagnostics.record('map.command', {command: record.command.type, intent: record.intent,
                duration_ms: performance.now() - commandStart, error: result.error});
        }
        results.push(result);
    }
    return {results, reply: json.reply, pending: json.pending};
}
