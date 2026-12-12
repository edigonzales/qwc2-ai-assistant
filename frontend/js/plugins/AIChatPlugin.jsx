import React, {useEffect, useRef, useState} from 'react';
import {useSelector, useStore} from 'react-redux';

import SideBar from 'qwc2/components/SideBar';
import InputContainer from 'qwc2/components/widgets/InputContainer';
import Spinner from 'qwc2/components/widgets/Spinner';
import LocaleUtils from 'qwc2/utils/LocaleUtils';

import limits from '../../../shared/limits.json' with {type: 'json'};
import {errorCode, runConversation} from './aichat/conversation.mjs';
import {createDiagnostics} from './aichat/diagnostics.mjs';
import {actionLabel, errorLabel, metadataNotice, presentTurn} from './aichat/presentation';
import {createQwcCommandExecutor, zoomToObject} from './aichat/qwc';
import {numberedLayer, selectLayer} from './aichat/tools.mjs';

import './style/AIChat.css';

export default function AIChatPlugin() {
    const store = useStore();
    const locale = useSelector(state => state.locale.current);
    const theme = useSelector(state => state.theme);
    const active = useRef(null);
    const scroll = useRef(null);
    const latest = useRef(null);
    const nextMessage = useRef(0);
    const pendingIntents = useRef(null);
    const [input, setInput] = useState('');
    const [turns, setTurns] = useState([]);
    const [layerResults, setLayerResults] = useState(null);
    const results = layerResults?.theme === theme ? layerResults.rows : [];
    const [objectResults, setObjectResults] = useState(null);
    const [objectNotice, setObjectNotice] = useState(null);
    const [pending, setPending] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const [details, setDetails] = useState(null);
    const [notice, setNotice] = useState(null);

    useEffect(() => () => active.current?.abort(), []);
    useEffect(() => {
        if (scroll.current && latest.current) {
            scroll.current.scrollTop += latest.current.getBoundingClientRect().top - scroll.current.getBoundingClientRect().top;
        }
    }, [pending, turns, layerResults, objectResults]);

    function cancel() {
        active.current?.abort();
        active.current = null;
        setPending('');
        setBusy(false);
    }

    function clear() {
        nextMessage.current++;
        cancel();
        pendingIntents.current = null;
        setTurns([]);
        setLayerResults(null);
        setObjectResults(null);
        setObjectNotice(null);
        setInput('');
        setError(null);
        setDetails(null);
        setNotice(null);
    }

    async function submit(event) {
        event.preventDefault();
        const message = input.trim();
        if (!message || active.current) return;
        const controller = new AbortController();
        const diagnostics = createDiagnostics();
        const turnKey = ++nextMessage.current;
        active.current = controller;
        setInput('');
        setError(null);
        setNotice(null);
        setPending(message);
        setObjectNotice(null);
        setBusy(true);
        const turnTheme = store.getState().theme;
        const followUp = pendingIntents.current && pendingIntents.current.theme === turnTheme ? pendingIntents.current.items : [];
        try {
            const executeCommand = createQwcCommandExecutor(store, controller.signal);
            const history = turns.filter(({assistant}) => assistant)
                .map(({user, assistant}) => ({user, assistant}));
            const response = await runConversation({
                message, history, lastResults: results, themeId: turnTheme?.current?.id, executeCommand, signal: controller.signal, diagnostics,
                pending: followUp.map(({goal, target, query}) => ({goal, target, query})),
                checkTheme: () => {
                    if (store.getState().theme !== turnTheme) throw new Error('themeChanged');
                }
            });
            if (turnKey !== nextMessage.current) return;
            const {answer, presented, objectRows, nextPending, confirmations, issue} =
                presentTurn(LocaleUtils, response, turnKey, followUp);
            pendingIntents.current = {theme: turnTheme, items: nextPending};
            const turn = {user: message, assistant: answer, key: turnKey};
            setTurns(previous => [...previous, turn].slice(-limits.historyTurns));
            if (presented) {
                setLayerResults({theme: turnTheme, rows: presented});
                setDetails(null);
            }
            if (objectRows) setObjectResults({theme: turnTheme, turn: turnKey, rows: objectRows});
            diagnostics.record('chat.display', {
                display: confirmations ? 'map_confirmation' : issue ? 'error' : presented || objectRows ? 'results' : 'text',
                result_count: presented?.length, confirmations, error: issue
            });
        } catch (err) {
            diagnostics.record('chat.display', {display: controller.signal.aborted ? 'aborted' : 'error',
                error: controller.signal.aborted ? undefined : errorCode(err)});
            if (!controller.signal.aborted) {
                setError({code: errorCode(err)});
                setInput(message);
            }
        } finally {
            if (active.current === controller) cancel();
        }
    }

    function showObject(object) {
        if (active.current || objectResults?.theme !== store.getState().theme) return;
        setError(null);
        setObjectNotice(null);
        try {
            const result = zoomToObject(store, object);
            if (pendingIntents.current?.theme === objectResults.theme) {
                pendingIntents.current.items = pendingIntents.current.items.filter(item =>
                    item.turn !== objectResults.turn || item.source_intent !== object.intent);
            }
            setObjectNotice({ref: object.ref, text: actionLabel(LocaleUtils, 'zoom_to_point', result)});
        } catch (err) {
            setError({code: errorCode(err, 'toolFailed')});
        }
    }

    async function resultAction(number, detailsOnly = false) {
        const layer = numberedLayer(results, number);
        if (!layer || active.current || layerResults.theme !== store.getState().theme) return;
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
            const pendingState = pendingIntents.current;
            const selected = await selectLayer(LocaleUtils, layer, detailsOnly, executeCommand, pendingState?.items,
                {signal: controller.signal, diagnostics});
            controller.signal.throwIfAborted();
            if (detailsOnly) {
                setDetails(selected.details);
            } else {
                setNotice({number, text: selected.text});
                if (pendingState?.theme === store.getState().theme) pendingState.items = selected.pending;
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

    return (
        <SideBar icon="catalog" id="AIChat" minWidth="min(18em, 100vw)" onHide={cancel} side="right"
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
                    {results.length > 0 ? (
                        <ol aria-label={LocaleUtils.tr('aichat.results')} className="aichat-results">
                            {results.map((layer, index) => (
                                <li key={index + layer.id}>
                                    {layer.subject ? <div className="aichat-theme">{layer.subject}</div> : null}
                                    <strong>{layer.title}</strong>
                                    {layer.themeTitle ? <div className="aichat-theme">{layer.themeTitle}</div> : null}
                                    {layer.description ? <p>{layer.description}</p> : null}
                                    <div className="aichat-buttons">
                                        <button className="button" disabled={busy} onClick={() => resultAction(index + 1, true)} type="button">
                                            {LocaleUtils.tr('aichat.details')}
                                        </button>
                                        {layer.action ? (
                                            <button className="button" disabled={busy} onClick={() => resultAction(index + 1)} type="button">
                                                {layer.action === 'remove_layer' ? LocaleUtils.tr('aichat.remove') : LocaleUtils.tr('aichat.show')}
                                            </button>
                                        ) : <small>{layer.id}</small>}
                                    </div>
                                    {details?.id === layer.id ? (
                                        <div className="aichat-detail">
                                            {details.metadata_truncated && details.title !== layer.title ? <strong>{details.title}</strong> : null}
                                            {details.metadata_truncated ? <p>{metadataNotice(LocaleUtils, details)}</p> : null}
                                            <p>{details.description}</p>
                                            <small>{details.id}</small>
                                        </div>
                                    ) : null}
                                    {notice?.number === index + 1 ? <p role="status">{notice.text}</p> : null}
                                </li>
                            ))}
                        </ol>
                    ) : null}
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
                <form className="aichat-compose" onSubmit={submit}>
                    {busy ? <div className="aichat-busy" role="status"><Spinner /> {LocaleUtils.tr('aichat.loading')}</div> : null}
                    <InputContainer>
                        <textarea aria-label={LocaleUtils.tr('aichat.question')} maxLength={limits.messageLength}
                            onChange={event => setInput(event.target.value)} placeholder={LocaleUtils.tr('aichat.question')}
                            role="input" rows={2} value={input} />
                    </InputContainer>
                    <div className="aichat-buttons">
                        <button className="button" disabled={busy || !input.trim()} type="submit">{LocaleUtils.tr('aichat.send')}</button>
                        {busy ? <button className="button" onClick={cancel} type="button">{LocaleUtils.tr('aichat.cancel')}</button> : null}
                        <button className="button" onClick={clear} type="button">{LocaleUtils.tr('aichat.clear')}</button>
                    </div>
                </form>
            </div>
        </SideBar>
    );
}
