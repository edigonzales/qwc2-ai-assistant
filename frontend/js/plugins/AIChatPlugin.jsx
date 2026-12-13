import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {useSelector, useStore} from 'react-redux';

import SideBar from 'qwc2/components/SideBar';
import InputContainer from 'qwc2/components/widgets/InputContainer';
import Spinner from 'qwc2/components/widgets/Spinner';
import LocaleUtils from 'qwc2/utils/LocaleUtils';

import limits from '../../../shared/limits.json' with {type: 'json'};
import {errorCode, stopConversation, submitConversation} from './aichat/conversation.mjs';
import {createDiagnostics} from './aichat/diagnostics.mjs';
import {objectContext, rememberObjects, selectedObject} from './aichat/objects.mjs';
import {actionLabel, errorLabel, metadataNotice, pendingLayerLists, presentTurn} from './aichat/presentation';
import {createQwcCommandExecutor, zoomToObject} from './aichat/qwc';
import {selectLayer} from './aichat/tools.mjs';

import './style/AIChat.css';

function fitInput(field) {
    // Measure wrapped text without a scrollbar. CSS limits the content to two through five lines.
    field.style.overflowY = 'hidden';
    field.style.removeProperty('height');
    const style = getComputedStyle(field);
    const height = field.scrollHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    field.style.setProperty('height', `${height}px`, 'important');
    field.style.removeProperty('overflow-y');
}

export default function AIChatPlugin() {
    const store = useStore();
    const locale = useSelector(state => state.locale.current);
    const theme = useSelector(state => state.theme.current);
    const active = useRef(null);
    const scroll = useRef(null);
    const latest = useRef(null);
    const nextMessage = useRef(0);
    // A confirmed partial turn updates the request snapshot synchronously on cancellation.
    const pendingIntents = useRef(null);
    const [input, setInput] = useState('');
    const [inputField, setInputField] = useState(null);
    const selected = useSelector(selectedObject);
    const [directory, setDirectory] = useState([]);
    const [turns, setTurns] = useState([]);
    const [layerResults, setLayerResults] = useState(null);
    const results = layerResults?.theme === theme ? layerResults.rows : [];
    const [objectResults, setObjectResults] = useState(null);
    const [objectNotice, setObjectNotice] = useState(null);
    const [pending, setPending] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const [details, setDetails] = useState(null);
    const [proposals, setProposals] = useState([]);
    const [notice, setNotice] = useState(null);
    const openLists = pendingLayerLists(pendingIntents.current?.theme === theme ? pendingIntents.current.items : []);

    useEffect(() => {
        setProposals([]);
        if (selected) {
            setDirectory(previous => rememberObjects(previous, [{
                filter: selected.dataproduct_id, id_field_name: selected.id_field_name,
                feature_id: selected.id, label: selected.text || selected.label
            }]));
        }
    }, [selected]);

    useLayoutEffect(() => {
        if (inputField) fitInput(inputField);
    }, [inputField, input]);

    useEffect(() => {
        if (!inputField) return undefined;
        const container = inputField.parentElement;
        let width = container.clientWidth;
        const observer = new ResizeObserver(() => {
            const nextWidth = container.clientWidth;
            if (nextWidth === width) return;
            width = nextWidth;
            fitInput(inputField);
        });
        observer.observe(container);
        return () => observer.disconnect();
    }, [inputField]);

    const cancel = useCallback((discard = false) => {
        stopConversation(active, discard);
        setPending('');
        setBusy(false);
    }, []);

    useEffect(() => {
        let previous = store.getState().theme;
        const unsubscribe = store.subscribe(() => {
            const next = store.getState().theme;
            const changed = next.current !== previous.current || (next.switching && !previous.switching);
            previous = next;
            if (changed) {
                cancel(true);
                pendingIntents.current = null;
                setLayerResults(null);
                setObjectResults(null);
                setProposals([]);
                setObjectNotice(null);
                setDetails(null);
                setNotice(null);
            }
        });
        return () => {
            unsubscribe();
            stopConversation(active, true);
        };
    }, [store, cancel]);
    useEffect(() => {
        if (scroll.current && latest.current) {
            scroll.current.scrollTop += latest.current.getBoundingClientRect().top - scroll.current.getBoundingClientRect().top;
        }
    }, [pending, turns, layerResults, objectResults]);

    function clear() {
        cancel(true);
        pendingIntents.current = null;
        setTurns([]);
        setDirectory([]);
        setProposals([]);
        setLayerResults(null);
        setObjectResults(null);
        setObjectNotice(null);
        setInput('');
        setError(null);
        setDetails(null);
        setNotice(null);
    }

    async function submit(message, selection) {
        if (!message || active.current) return;
        const {current: turnTheme, switching} = store.getState().theme;
        if (switching) {
            setError({code: 'mapNotReady'});
            return;
        }
        const followUp = pendingIntents.current?.theme === turnTheme ? pendingIntents.current.items : [];
        if (selection && !followUp.some(item => item.list_id === selection.list_id &&
            item.candidates.some(row => row.id === selection.candidate_id))) {
            setError({code: 'invalidSelection'});
            return;
        }
        const controller = new AbortController();
        const diagnostics = createDiagnostics();
        const turnKey = ++nextMessage.current;
        active.current = controller;
        if (!selection) setInput('');
        setError(null);
        setNotice(null);
        setPending(message);
        setProposals([]);
        setObjectNotice(null);
        setBusy(true);
        try {
            const executeCommand = createQwcCommandExecutor(store, controller.signal);
            const history = turns.slice(-limits.historyTurns).filter(({assistant}) => assistant)
                .map(({user, assistant}) => ({user, assistant}));
            const checkTheme = () => {
                const current = store.getState().theme;
                if (current.current !== turnTheme || current.switching) throw new Error('themeChanged');
            };
            const context = objectContext(directory, selected, message, followUp);
            let waiting = true;
            await submitConversation(active, controller, {
                context,
                message, selection, history, lastResults: results, themeId: turnTheme?.id,
                executeCommand, diagnostics, pending: followUp, checkTheme: () => {
                    checkTheme();
                    if (waiting && selectedObject(store.getState()) !== selected) throw new Error('invalidSelection');
                    waiting = false;
                }
            }, response => {
                const {answer, presented, objectRows, nextPending, confirmations, issue} =
                    presentTurn(LocaleUtils, response, turnKey, followUp);
                pendingIntents.current = {theme: turnTheme, items: nextPending};
                if (!controller.signal.aborted) {
                    setProposals(response.results.filter(result => result.proposal && !result.error));
                }
                const turn = {user: message, assistant: answer, key: turnKey};
                setTurns(previous => [...previous, turn]);
                const known = response.results.flatMap(result => result.objects || []);
                if (known.length) setDirectory(previous => rememberObjects(previous, known));
                if (presented) {
                    setLayerResults({theme: turnTheme, rows: presented});
                    setDetails(null);
                }
                if (objectRows) setObjectResults({theme: turnTheme, turn: turnKey, rows: objectRows});
                diagnostics.record('chat.display', {
                    display: confirmations ? 'map_confirmation' : issue ? 'error' : presented || objectRows ? 'results' : 'text',
                    result_count: presented?.length, confirmations, error: issue
                });
            });
        } catch (err) {
            diagnostics.record('chat.display', {display: controller.signal.aborted ? 'aborted' : 'error',
                error: controller.signal.aborted ? undefined : errorCode(err)});
            if (!controller.signal.aborted) {
                setError({code: errorCode(err)});
                if (!selection) setInput(message);
            }
        } finally {
            if (active.current === controller) cancel();
        }
    }

    async function confirm(result) {
        if (active.current || !proposals.includes(result) || theme !== store.getState().theme.current) return;
        const controller = new AbortController();
        active.current = controller;
        setBusy(true);
        setError(null);
        try {
            const execute = createQwcCommandExecutor(store, controller.signal);
            const outcome = await execute(result.proposal, result.data);
            controller.signal.throwIfAborted();
            if (theme !== store.getState().theme.current) throw new Error('themeChanged');
            setProposals(previous => previous.filter(item => item !== result));
            if (result.pending_id && pendingIntents.current?.theme === theme) {
                pendingIntents.current.items = pendingIntents.current.items.filter(item => item.id !== result.pending_id);
            }
            setNotice(actionLabel(LocaleUtils, result.proposal.type, outcome));
        } catch (err) {
            if (!controller.signal.aborted) setError({code: errorCode(err, 'toolFailed')});
        } finally {
            if (active.current === controller) cancel();
        }
    }

    function showObject(object) {
        if (active.current || objectResults?.theme !== store.getState().theme.current) return;
        setError(null);
        setProposals([]);
        setObjectNotice(null);
        try {
            const result = zoomToObject(store, object);
            const previous = pendingIntents.current;
            if (previous?.theme === objectResults.theme) {
                pendingIntents.current = {...previous, items: previous.items.filter(item =>
                    object.pendingId ? item.id !== object.pendingId :
                        item.turn !== objectResults.turn || item.source_intent !== object.intent)};
            }
            setObjectNotice({ref: object.ref, text: actionLabel(LocaleUtils, 'zoom_to_point', result)});
        } catch (err) {
            setError({code: errorCode(err, 'toolFailed')});
        }
    }

    async function resultAction(layer, key, detailsOnly = false) {
        const currentTheme = store.getState().theme;
        if (active.current || currentTheme.switching || theme !== currentTheme.current) return;
        if (layer.selection && !detailsOnly) {
            await submit(layer.title, layer.selection);
            return;
        }
        if (!detailsOnly) setProposals([]);
        const name = detailsOnly ? 'get_layer_details' : layer.action;
        const controller = new AbortController();
        const diagnostics = createDiagnostics();
        active.current = controller;
        setError(null);
        setNotice(null);
        setBusy(true);
        const start = performance.now();
        try {
            const executeCommand = createQwcCommandExecutor(store, controller.signal);
            const choice = await selectLayer(LocaleUtils, layer, detailsOnly, executeCommand, pendingIntents.current?.items,
                {signal: controller.signal, diagnostics});
            controller.signal.throwIfAborted();
            if (theme !== store.getState().theme.current) throw new Error('themeChanged');
            if (detailsOnly) {
                setDetails({key, data: choice.details});
            } else {
                setNotice(choice.text);
                if (pendingIntents.current?.theme === theme) pendingIntents.current = {theme, items: choice.pending};
            }
            diagnostics.record('result.action', {tool: name, duration_ms: performance.now() - start, map_confirmed: !detailsOnly});
        } catch (err) {
            diagnostics.record('result.action', {tool: name, duration_ms: performance.now() - start,
                error: controller.signal.aborted ? 'aborted' : errorCode(err, 'toolFailed')});
            if (!controller.signal.aborted) setError({code: errorCode(err, 'toolFailed')});
        } finally {
            if (active.current === controller) cancel();
        }
    }

    function resultList(rows, listKey, subject) {
        return (
            <React.Fragment key={listKey}>
                {subject ? <div className="aichat-theme">{subject}</div> : null}
                <ol aria-label={subject || LocaleUtils.tr('aichat.results')} className="aichat-results">
                    {rows.map((layer, index) => {
                        const key = listKey + ':' + index;
                        const detail = details?.key === key ? details.data : null;
                        return (
                            <li key={key}>
                                {layer.subject ? <div className="aichat-theme">{layer.subject}</div> : null}
                                <strong>{layer.title}</strong>
                                {layer.themeTitle ? <div className="aichat-theme">{layer.themeTitle}</div> : null}
                                {layer.description ? <p>{layer.description}</p> : null}
                                <div className="aichat-buttons">
                                    <button className="button" disabled={busy} onClick={() => resultAction(layer, key, true)} type="button">
                                        {LocaleUtils.tr('aichat.details')}
                                    </button>
                                    {layer.action || layer.selection ? (
                                        <button className="button" disabled={busy} onClick={() => resultAction(layer, key)} type="button">
                                            {layer.selection ? LocaleUtils.tr('aichat.select') :
                                                layer.action === 'hide_layer' ? LocaleUtils.tr('aichat.hide') :
                                                    layer.action === 'remove_layer' ? LocaleUtils.tr('aichat.remove') : LocaleUtils.tr('aichat.show')}
                                        </button>
                                    ) : <small>{layer.id}</small>}
                                </div>
                                {detail ? (
                                    <div className="aichat-detail">
                                        {detail.metadata_truncated && detail.title !== layer.title ? <strong>{detail.title}</strong> : null}
                                        {detail.metadata_truncated ? <p>{metadataNotice(LocaleUtils, detail)}</p> : null}
                                        <p>{detail.description}</p>
                                        <small>{detail.id}</small>
                                    </div>
                                ) : null}
                            </li>
                        );
                    })}
                </ol>
            </React.Fragment>
        );
    }

    return (
        <SideBar icon="catalog" id="AIChat" minWidth="min(18em, 100vw)" onHide={() => cancel()} side="right"
            title={LocaleUtils.tr('appmenu.items.AIChat')} width="min(26em, 100vw)">
            <div className="aichat" lang={locale} role="body">
                <div aria-live="polite" className="aichat-scroll" ref={scroll} role="log">
                    {turns.map(turn => (
                        <React.Fragment key={turn.key}>
                            <p aria-label={LocaleUtils.tr('aichat.you')} className="aichat-user">{turn.user}</p>
                            <p aria-label={LocaleUtils.tr('appmenu.items.AIChat')} className="aichat-answer"
                                ref={!pending && turn === turns.at(-1) ? latest : null}>{turn.assistant}</p>
                        </React.Fragment>
                    ))}
                    {results.length > 0 ? resultList(results, 'latest') : null}
                    {openLists.map(list => resultList(list.rows, list.key, list.subject))}
                    {proposals.map(result => {
                        const command = result.proposal;
                        const verb = command.type === 'remove_layer' ? LocaleUtils.tr('aichat.remove') :
                            command.type === 'hide_layer' ? LocaleUtils.tr('aichat.hide') : LocaleUtils.tr('aichat.show');
                        const target = command.layer?.title || command.label || command.coordinates.join(' / ');
                        return (<button className="button aichat-confirm" disabled={busy} key={result.intent}
                            onClick={() => confirm(result)} type="button">{verb} · {target}</button>);
                    })}
                    {notice ? <p role="status">{notice}</p> : null}
                    {objectResults && objectResults.theme === theme && objectResults.rows.length > 0 ? (
                        <ul aria-label={LocaleUtils.tr('aichat.objectResults')} className="aichat-results">
                            {objectResults.rows.map(object => (
                                <li key={object.ref}>
                                    {object.subject ? <div className="aichat-theme">{object.subject}</div> : null}
                                    <strong>{object.label}</strong>
                                    {object.bbox ? (
                                        <div className="aichat-buttons">
                                            <button className="button" disabled={busy} onClick={() => showObject(object)} type="button">
                                                {LocaleUtils.tr('aichat.show')}
                                            </button>
                                        </div>
                                    ) : <div className="aichat-theme">{LocaleUtils.tr('aichat.error.geoResponse')}</div>}
                                    {objectNotice?.ref === object.ref ? <p role="status">{objectNotice.text}</p> : null}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                    {pending ? <p aria-label={LocaleUtils.tr('aichat.you')} className="aichat-user" ref={latest}>{pending}</p> : null}
                </div>
                {error ? <p className="aichat-error" role="alert">
                    {errorLabel(LocaleUtils, error.code)}
                </p> : null}
                {directory.length ? (
                    <details className="aichat-directory">
                        <summary>{LocaleUtils.tr('aichat.directory')} ({directory.length})</summary>
                        {directory.map(row => (
                            <div className="aichat-buttons" key={row.ref}>
                                <button className="button" disabled={busy} onClick={() => setInput(text => (text + ' ' + row.ref + ' ').trimStart().slice(0, limits.messageLength))}
                                    type="button">
                                    {row.ref} · {row.label}
                                </button>
                                <button className="button" disabled={busy} onClick={() => submit(LocaleUtils.tr('aichat.zoomRef', row.ref))} type="button">
                                    {LocaleUtils.tr('aichat.show')}
                                </button>
                            </div>
                        ))}
                    </details>
                ) : null}
                <form className="aichat-compose" onSubmit={event => {
                    event.preventDefault();
                    submit(input.trim());
                }}>
                    {busy ? <div className="aichat-busy" role="status"><Spinner /> {LocaleUtils.tr('aichat.loading')}</div> : null}
                    <InputContainer>
                        <textarea aria-label={LocaleUtils.tr('aichat.question')} maxLength={limits.messageLength}
                            onChange={event => setInput(event.target.value)} placeholder={LocaleUtils.tr('aichat.question')}
                            ref={CSS.supports('field-sizing', 'content') ? null : setInputField}
                            role="input" rows={2} value={input} />
                    </InputContainer>
                    <div className="aichat-buttons">
                        <button className="button" disabled={busy || !input.trim()} type="submit">{LocaleUtils.tr('aichat.send')}</button>
                        {busy ? <button className="button" onClick={() => cancel()} type="button">{LocaleUtils.tr('aichat.cancel')}</button> : null}
                        <button className="button" onClick={clear} type="button">{LocaleUtils.tr('aichat.clear')}</button>
                    </div>
                </form>
            </div>
        </SideBar>
    );
}
