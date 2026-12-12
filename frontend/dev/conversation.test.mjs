import assert from 'node:assert/strict';
import {test} from 'node:test';

import {runConversation} from '../js/plugins/aichat/conversation.mjs';
import {presentTurn} from '../js/plugins/aichat/presentation.js';
import {selectLayer} from '../js/plugins/aichat/tools.mjs';
import de from '../static/translations/de-CH.json' with {type: 'json'};

const options = {message: 'Gehe nach Solothurn zur Langendorfstrasse 19b', history: [],
    lastResults: [], themeId: 'default'};
const point = {type: 'zoom_to_point', coordinates: [2605899, 1229278], crs: 'EPSG:2056',
    target_scale: 1000, label: 'Langendorfstrasse 19b, Solothurn'};

test('one chat request carries context and the browser executes verified coordinates locally', async() => {
    const outcome = {center: point.coordinates, scale: 1000};
    const previous = {id: 'layer.one', title: 'Eins', description: 'A longer catalog description'};
    const history = [{user: 'Suche Wasser', assistant: 'Matching layers (1)'}];
    const pending = [{goal: 'zoom_to_result', target: 'Langendorfstrasse 19b', query: 'Langendorfstrasse 19b in Solothurn'}];
    const calls = [];
    const response = await runConversation({
        ...options, history, lastResults: [previous], pending,
        fetchImpl: async(url, request) => {
            calls.push(url);
            assert.equal(request.method, 'POST');
            assert.equal(request.redirect, 'error');
            assert.equal(request.headers['X-AI-Round'], undefined);
            assert.deepEqual(JSON.parse(request.body), {
                message: options.message, history, pending, theme_id: 'default',
                last_results: [{id: previous.id, title: previous.title}]
            });
            return Response.json({results: [{intent: 1, command: point}]});
        },
        executeCommand(command) {
            assert.deepEqual(command, point);
            return outcome;
        }
    });
    assert.deepEqual(calls, ['/assistant-api/v1/chat']);
    assert.deepEqual(response.results, [{intent: 1, command: point, outcome}]);
});

test('local reads wait for preceding commands and a failed command preserves other results', async() => {
    const add = {type: 'add_layer', layer: {id: 'layer.one', title: 'Eins', qwcLayerName: 'layer.one'}};
    const read = {type: 'get_visible_layers'};
    const data = {type: 'object_results', candidates: []};
    const clarification = {message: 'Welchen Ort meinst du?', pending: {goal: 'zoom_to_result', target: 'Olten', source_intent: 3}};
    const error = {intent: 4, error: 'datasetUnavailable'};
    let finishAdding;
    const visibleLayers = [];
    const commands = [];
    const waiting = runConversation({
        ...options,
        fetchImpl: async() => Response.json({
            results: [{intent: 1, command: add}, {intent: 2, command: read},
                {intent: 3, data, clarification, command: point, outcome: {fake: true}}, error],
            pending: [{goal: 'zoom_to_result', target: 'Alte Adresse'}]
        }),
        async executeCommand(command) {
            commands.push(command.type);
            if (command.type === 'add_layer') {
                await new Promise(resolve => { finishAdding = resolve; });
                visibleLayers.push(command.layer);
            } else if (command.type === 'get_visible_layers') {
                return {layers: visibleLayers, total: visibleLayers.length};
            } else {
                throw new Error('mapNotReady');
            }
            return {title: command.layer.title, enabled: 1, total: 1};
        }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(commands, ['add_layer']);
    finishAdding();
    const response = await waiting;
    assert.deepEqual(commands, ['add_layer', 'get_visible_layers', 'zoom_to_point']);
    assert.equal(response.results[0].outcome.title, 'Eins');
    assert.deepEqual(response.results[1].outcome, {layers: [add.layer], total: 1});
    assert.deepEqual(response.results[2], {intent: 3, data, clarification, command: point, outcome: null, error: 'mapNotReady'});
    assert.deepEqual(response.results[3], {...error, outcome: null});
    assert.deepEqual(response.pending, [{goal: 'zoom_to_result', target: 'Alte Adresse'}]);
});

test('a changed theme prevents late command execution', async() => {
    const theme = {id: 'default'};
    let currentTheme = theme;
    await assert.rejects(runConversation({
        ...options,
        fetchImpl: async() => {
            currentTheme = {...theme};
            return Response.json({results: [{intent: 1, command: point}]});
        },
        checkTheme() {
            if (currentTheme !== theme) throw new Error('themeChanged');
        },
        executeCommand: () => assert.fail('no execution on a changed theme')
    }), {message: 'themeChanged'});
});

test('cancelling with a response in flight prevents late QWC execution', async() => {
    const controller = new AbortController();
    await assert.rejects(runConversation({
        ...options, signal: controller.signal,
        fetchImpl: async() => {
            controller.abort();
            return Response.json({results: [{intent: 1, command: point}]});
        },
        executeCommand: () => assert.fail('no execution after cancellation')
    }), {name: 'AbortError'});
});

const locale = {
    tr(key, ...args) {
        return key.split('.').reduce((messages, part) => messages[part], de.messages)
            .replace(/\{(\d+)\}/g, (_, i) => args[i]);
    }
};

test('the displayed turn keeps subjects, failures and choices even after verbose metadata', () => {
    const results = [
        {data: {type: 'layer_details', layer_type: 'layergroup', title: 'Gruppe', id: 'test.g', description: 'Text'.repeat(1000)}},
        {target: 'Grundstück 999', data: {type: 'object_results', candidates: [], query: '999', partial: false}},
        {target: 'Testweg', data: {type: 'object_results', candidates: [], partial: true}, clarification: {message: 'Welcher Ort?'}},
        {target: 'Wasser', error: 'datasetUnavailable'},
        {target: 'Gefahr', alternative: 'Fliesstiefen', data: {type: 'layer_results', ranking_error: 'providerTimeout',
            layers: [{id: 'test.a', title: 'Tiefe'}]}},
        {command: {type: 'add_layer'}, outcome: {title: 'Grenzen', changed: false, enabled: 1, total: 1}},
        {command: {type: 'add_layer'}, outcome: {title: 'Gruppe', changed: true, enabled: 1, total: 2}},
        {command: {type: 'remove_layer'}, error: 'mapActionFailed'}
    ];
    const {answer, presented} = presentTurn(locale, {results});
    assert.ok(answer.length <= 4000);
    assert.match(answer, /Gruppe\ntest.g\nText.*…\nGrundstück 999\n999\nKeine passenden/);
    assert.match(answer, /Testweg\nErgebnis unvollständig.*\nWelcher Ort\?\nWasser\nDer Data Service/);
    assert.match(answer, /Alternativsuche nach «Fliesstiefen».*\nReihung fehlgeschlagen/);
    assert.equal(presented[0].action, 'add_layer');
    assert.match(answer, /Grenzen» war bereits aktiv.*\n«Gruppe» .*1 von 2 Ebenen.*\nDie Kartenaktion/);
    assert.doesNotMatch(answer, /entfernt/);
});

test('point answers distinguish zero matches, incomplete attributes and invalid data without expanding codes', () => {
    const location = {label: 'Testweg 1', easting: 2607600, northing: 1228517};
    const data = {type: 'feature_results', dataset_id: 'test.data', numberMatched: 0, numberReturned: 0, features: []};
    const {answer} = presentTurn(locale, {results: [
        {point: location, data}, {point: location, data: {...data, partial: true, numberMatched: 2, numberReturned: 1, features: [{properties: {typ: 'S2'}}]}},
        {point: location, dataset_id: 'test.b', error: 'invalidData'}
    ]});
    assert.match(answer, /Testweg 1 · LV95 2607600 \/ 1228517\nKeine Treffer im Datensatz test.data am abgefragten Punkt/);
    assert.match(answer, /1 von 2 .*test.data.*\nErgebnis unvollständig.*\ntyp = S2\n/);
    assert.match(answer, /nicht gelesen werden.*\nTestweg 1 .*\ntest.b/);
    assert.equal(answer.match(/Keine Treffer/g).length, 1);
});

test('a Java-shaped reply without P1 context still displays data and executes commands', async() => {
    const response = await runConversation({...options, fetchImpl: async() => Response.json({results: [
        {intent: 1, data: {type: 'layer', title: 'Test', id: 'test.one', description: 'Quelle'}},
        {intent: 2, command: point},
        {intent: 3, data: {type: 'layer_results', layers: [{id: 'test.one', title: 'Test'}]}}
    ]}), executeCommand: command => ({label: command.label, center: command.coordinates, scale: 1000})});
    const {answer, presented} = presentTurn(locale, response);
    assert.match(answer, /Test\ntest.one\nQuelle\n«Langendorfstrasse 19b, Solothurn».*1:1000.*\n1 Layer/);
    assert.equal(presented[0].id, 'test.one');
});

test('empty lists need explicit completeness to report no matches', () => {
    for (const data of [{type: 'layer_results', layers: []}, {type: 'object_results', candidates: []}]) {
        const {answer} = presentTurn(locale, {results: [{data}]});
        assert.match(answer, /unvollständig/);
        const complete = presentTurn(locale, {results: [{data: {...data, partial: false}}]});
        assert.match(complete.answer, /kein passender|Keine passenden/);
    }
});

test('no subsequent execution after theme switch or cancellation during a command', async() => {
    for (const abort of [false, true]) {
        const controller = new AbortController();
        let calls = 0;
        const pending = runConversation({...options, signal: controller.signal,
            fetchImpl: async() => Response.json({results: [{command: point}, {command: point}, {error: 'invalidData'}]}),
            executeCommand() {
                calls++;
                if (abort) controller.abort();
                throw new Error('themeChanged');
            }});
        const response = await pending;
        const reason = abort ? 'cancelled' : 'themeChanged';
        assert.deepEqual(response.results.map(row => row.error), [reason, reason, 'invalidData']);
        const {answer} = presentTurn(locale, response);
        assert.doesNotMatch(answer, /angezeigt/);
        assert.match(answer, /Geoabfrage konnte nicht gelesen werden/);
        assert.equal(calls, 1);
    }
});

test('remove selection reads details and dispatches only removal for the selected pending intent', async() => {
    const data = {type: 'layer_results', layers: [{id: 'test.a'}, {id: 'test.b'}]};
    const results = ['add_layer', 'remove_layer'].map((goal, i) => ({intent: i + 1, data,
        clarification: {message: 'Auswahl?', pending: {source_intent: i + 1, goal, target: 'Grenzen'}}}));
    const {presented, nextPending} = presentTurn(locale, {results}, 5);
    const details = {id: 'test.b', title: 'Test B', type: 'layer'};
    const api = {fetchImpl: async() => Response.json(details)};
    const commands = [];
    const execute = command => {
        commands.push(command);
        return {title: command.layer.title, removed: true};
    };
    const choice = presented[3];
    assert.equal(presented[1].action, 'add_layer');
    assert.equal(choice.action, 'remove_layer');
    assert.deepEqual(await selectLayer(locale, choice, true, execute, nextPending, api), {details});
    assert.deepEqual(commands, []);
    const older = {...nextPending[1], turn: 4};
    const selected = await selectLayer(locale, choice, false, execute, [...nextPending, older], api);
    assert.deepEqual(commands, [{type: 'remove_layer', layer: details}]);
    assert.deepEqual(selected.pending, [nextPending[0], older]);
    assert.equal(selected.text, '«Test B» wurde von der Karte entfernt.');
});
