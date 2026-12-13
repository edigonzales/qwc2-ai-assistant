import assert from 'node:assert/strict';
import {test} from 'node:test';

import {runConversation, stopConversation, submitConversation} from '../js/plugins/aichat/conversation.mjs';
import {pendingLayerLists, presentTurn} from '../js/plugins/aichat/presentation.js';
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

test('the chat submit and cancel handlers close only the commands confirmed before stopping', async() => {
    for (const stop of ['complete', 'cancel', 'discard']) {
        const pending = ['a', 'b'].map(letter => ({
            id: letter.repeat(32), goal: 'add_layer', target: letter, args: {id: 'fixture.' + letter}, waiting_for: 'map'
        }));
        const commands = pending.map(item => ({type: 'add_layer', layer: {title: item.target, id: item.args.id}}));
        const remaining = {...pending[1], args: {...pending[1].args, query: 'Ergänzter Testlayer'}};
        const active = {current: new AbortController()};
        const started = [];
        const published = [];
        let release;
        let snapshot = pending;
        const waiting = new Promise(ready => {
            release = ready;
        });
        let secondStarted;
        const atSecond = new Promise(ready => {
            secondStarted = ready;
        });
        const operation = submitConversation(active, active.current, {
            ...options, pending, checkTheme() {},
            fetchImpl: async() => Response.json({
                pending: [pending[0], remaining],
                results: [...commands.map((command, index) => ({intent: index + 1, command, pending_id: pending[index].id})),
                    {intent: 3, command: {type: 'get_visible_layers'}}]
            }),
            async executeCommand(command) {
                started.push(command.layer?.title || command.type);
                if (command.layer?.title === 'b') {
                    secondStarted();
                    await waiting;
                }
                return command.layer ? {title: command.layer.title, enabled: 1, total: 1} : {total: 0, layers: []};
            }
        }, response => {
            const turn = presentTurn(locale, response, 1, snapshot);
            snapshot = turn.nextPending;
            published.push(turn);
        });

        await atSecond;
        if (stop !== 'complete') stopConversation(active, stop === 'discard');
        if (stop === 'cancel') {
            assert.equal(published[0].confirmations, 1);
            assert.match(published[0].answer, /«a» ist in der Karte aktiv/);
            assert.doesNotMatch(published[0].answer, /«b» ist in der Karte aktiv/);
            active.current = new AbortController();
            await submitConversation(active, active.current, {
                ...options, pending: snapshot, checkTheme() {},
                async fetchImpl(url, request) {
                    assert.deepEqual(JSON.parse(request.body).pending, [remaining]);
                    return Response.json({results: [], pending: [], reply: 'Neuer Turn'});
                }
            }, response => {
                snapshot = response.pending;
                published.push(response);
            });
        }
        release();
        await operation;
        assert.deepEqual(started, stop === 'complete' ? ['a', 'b', 'get_visible_layers'] : ['a', 'b']);
        if (stop === 'complete') {
            assert.equal(published.length, 1);
            assert.deepEqual(snapshot, []);
        } else if (stop === 'discard') {
            assert.deepEqual(published, []);
        } else {
            assert.equal(published.length, 2);
            assert.deepEqual(snapshot, []);
        }
    }
});

test('pending dataset views keep their list and address through details and unrelated catalog results', async() => {
    const candidate = {id: 'fixture.shared', title: 'Testgewässer'};
    const pending = [1, 2].map(number => ({
        id: String(number).repeat(32), list_id: String(number + 2).repeat(32), goal: 'query_features',
        target: 'Testgewässer am Aareweg ' + number, args: {address: 'Aareweg ' + number}, candidates: [candidate]
    }));
    const independent = presentTurn(locale, {
        pending,
        results: [{data: {type: 'layer_results', layers: [{id: 'fixture.foreign', title: 'Andere Liste'}], partial: false}}]
    }, 2);
    assert.equal(independent.presented[0].id, 'fixture.foreign');
    const [first, second] = pendingLayerLists(independent.nextPending);
    assert.deepEqual([first.subject, second.subject], pending.map(item => item.target));
    assert.equal(second.rows[0].action, null);
    const calls = [];
    const details = await selectLayer(locale, second.rows[0], true, () => assert.fail('Details changed the map'), pending, {
        async fetchImpl(url, request) {
            calls.push(url);
            assert.deepEqual(JSON.parse(request.body), {name: 'get_layer_details', args: {id: candidate.id}});
            return Response.json(candidate);
        }
    });
    assert.deepEqual(details, {details: candidate});
    const result = await runConversation({
        ...options, selection: second.rows[0].selection, pending, lastResults: independent.presented,
        async fetchImpl(url, request) {
            calls.push(url);
            assert.deepEqual(JSON.parse(request.body), {
                selection: {list_id: pending[1].list_id, candidate_id: candidate.id}, theme_id: options.themeId, pending
            });
            return Response.json({
                pending: [pending[0]],
                results: [{data: {type: 'feature_results', dataset_id: candidate.id,
                    numberMatched: 0, partial: false, features: []}}]
            });
        },
        executeCommand: () => assert.fail('A dataset choice changed the map')
    });
    assert.deepEqual(calls, ['/assistant-api/v1/geo', '/assistant-api/v1/chat']);
    assert.deepEqual(presentTurn(locale, result, 3, pending).nextPending, [pending[0]]);
});

test('an open map intent is retired only after the confirmed command and can be retried by the user', async() => {
    const layer = {id: 'fixture.map', title: 'Testlayer'};
    const pending = [{id: '1'.repeat(32), goal: 'add_layer',
        target: layer.title, args: {id: layer.id}, waiting_for: 'map'}];
    const command = {type: 'add_layer', layer};
    const calls = [];
    const execute = async(input, outcome) => runConversation({
        ...options, message: 'nochmals', pending: input, async fetchImpl(url, request) {
            assert.deepEqual(JSON.parse(request.body).pending, pending);
            return Response.json({pending, results: [{intent: 1, pending_id: pending[0].id, command}]});
        },
        executeCommand: actual => {
            calls.push(actual);
            return outcome;
        }
    });
    const failed = presentTurn(locale, await execute(pending, {enabled: 0}), 1, pending);
    assert.deepEqual(failed.nextPending, pending);
    assert.equal(failed.issue, 'mapActionFailed');
    assert.equal(failed.confirmations, 0);
    assert.deepEqual(calls, [command]);
    const done = presentTurn(locale, await execute(failed.nextPending, {title: layer.title, enabled: 1, total: 1}), 2, pending);
    assert.deepEqual(done.nextPending, []);
    assert.equal(done.confirmations, 1);
    assert.deepEqual(calls, [command, command]);
});

test('all eight results share the full display budget even when the long result comes last', () => {
    const query = 'Kantonale und kommunale Schutzgebiete und Schutzobjekte aus der rechtskräftigen Nutzungsplanung';
    const address = 'Kantonale Verwaltungsstrasse beim alten Bahnhof und Gemeindezentrum im historischen Quartier 19b, 4500 Solothurn';
    const target = query + ' an der ' + address;
    const dataset = 'ch.so.arp.nutzungsplanung.ueberlagernde_festlegungen.schutzgebiete_und_schutzobjekte.kommunale_bestimmungen_und_oeffentliche_hinweise.besondere_kommunale_festlegungen.rechtskraeftiger_stand';
    const first = {
        intent: 1,
        target,
        query,
        point: {
            label: address + ' (Adresse)',
            easting: 2607600,
            northing: 1228517
        },
        data: {
            type: 'feature_results',
            dataset_id: dataset,
            numberMatched: 1,
            numberReturned: 1,
            partial: true,
            features: [{properties: {typ: 'S2'}}]
        }
    };
    const others = Array.from({length: 7}, (_, i) => ({
        intent: i + 2,
        command: {type: 'add_layer'},
        outcome: {
            title: 'Ebene ' + (i + 2),
            changed: true,
            enabled: 1,
            total: 1
        }
    }));

    for (const results of [[first, ...others], [...others, first]]) {
        const {answer} = presentTurn(locale, {results});
        const feature = [target, query, address + ' (Adresse) · LV95 2607600 / 1228517',
            locale.tr('aichat.featuresFound', 1, 1, dataset), locale.tr('aichat.incomplete'), 'typ = S2'].join('\n');
        const confirmations = others.map(row => locale.tr('aichat.layerShown', row.outcome.title, 1, 1));
        const expected = results[0] === first ? [feature, ...confirmations] : [...confirmations, feature];
        assert.ok(answer.length <= 4000);
        assert.equal(answer, expected.join('\n'));
    }
});

test('the displayed turn keeps subjects, failures and choices even after verbose metadata', () => {
    const description = 'Lange Metadaten '.repeat(110);
    const metadata = {type: 'layer_details', layer_type: 'layergroup', title: 'Gruppe',
        id: 'test.g', description, metadata_truncated: true};
    const results = [
        ...[1, 2, 3].map(n => ({data: {...metadata, id: metadata.id + n}})),
        {target: 'Grundstück 999', data: {type: 'object_results', candidates: [], query: '999', partial: false}},
        {target: 'Testweg', data: {type: 'object_results', candidates: [], partial: true}, clarification: {message: 'Welcher Ort?'}},
        {target: 'Wasser', error: 'datasetUnavailable'},
        {target: 'Gefahr', alternative: 'Fliesstiefen', data: {type: 'layer_results', ranking_error: 'providerTimeout',
            layers: [{id: 'test.a', title: 'Tiefe'}]}},
        {point: {easting: 2607600, northing: 1228517}, data: {type: 'feature_results',
            dataset_id: 'test.data', numberReturned: 1, numberMatched: 2, partial: true, features: [{properties: {typ: 'S2'}}]}},
        {command: {type: 'remove_layer'}, error: 'mapActionFailed'}
    ];
    const {answer, presented} = presentTurn(locale, {results});
    assert.ok(answer.length <= 4000);
    assert.ok(description.length * 3 > 5000);
    assert.equal(answer.match(/Layer-Metadaten wurden gekürzt\./g)?.length, 3);
    assert.match(answer, /Gruppe\ntest.g1\nLayer-Metadaten wurden gekürzt\./);
    assert.match(answer, /Grundstück 999\n999\nKeine passenden/);
    assert.match(answer, /Testweg\nErgebnis unvollständig.*\nWelcher Ort\?\nWasser\nDer Data Service/);
    assert.match(answer, /Alternativsuche nach «Fliesstiefen».*\nReihung fehlgeschlagen/);
    assert.equal(presented[0].action, 'add_layer');
    assert.match(answer, /LV95 2607600 \/ 1228517\n1 von 2 .*test.data.*\nErgebnis unvollständig.*\ntyp = S2/);
    assert.match(answer, /Die Kartenaktion konnte nicht bestätigt werden\.\nDie Darstellung wurde gekürzt\.$/);
    assert.doesNotMatch(answer, /entfernt/);
});

test('under pressure a short code can fit even if the other attributes of its feature cannot', () => {
    const summary = 'Test ' + 'Z'.repeat(190);
    const address = '🚪'.repeat(150);
    const question = 'Kannst du die Adresse prüfen?';
    const message = 'Kein Treffer für «' + address + '». ' + question;
    const pendingResults = Array.from({length: 7}, (_, i) => ({
        target: 'Gebiet ' + (i + 1) + ' ' + 'O'.repeat(200),
        dataset_id: summary,
        clarification: {message}
    }));
    const {answer} = presentTurn(locale, {results: [...pendingResults, {
        data: {type: 'feature_results', dataset_id: summary, numberMatched: 1, numberReturned: 1, partial: true,
            features: [{properties: {description: 'X'.repeat(150), comment: 'Y'.repeat(150), typ: 'S2'}}]}
    }]});
    assert.ok(answer.length <= 4000);
    assert.equal(answer.split(question).length - 1, 7);
    assert.match(answer, /typ = S2/);
    assert.match(answer, /Ergebnis unvollständig/);
    assert.match(answer, /Darstellung wurde gekürzt/);
    assert.doesNotMatch(answer, /[\uD800-\uDFFF]/u);
});

test('confirmed layer outcomes describe prior visibility and the actual group count', () => {
    const command = {type: 'add_layer'};
    const {answer} = presentTurn(locale, {results: [
        {command, outcome: {title: 'Grenzen', changed: false, enabled: 1, total: 1}},
        {command, outcome: {title: 'Gruppe', changed: true, enabled: 1, total: 2}}
    ]});
    assert.match(answer, /Grenzen» war bereits aktiv.*\n«Gruppe» .*1 von 2 Ebenen/);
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
    assert.doesNotMatch(answer, /gekürzt/);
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

test('references outlive the history window, never store geometry and require a real active marker', async() => {
    const {objectContext, rememberObjects, selectedObject} = await import('../js/plugins/aichat/objects.mjs');
    const rows = Array.from({length: 15}, (_, id) => ({filter: 'parcels', id_field_name: 't_id', feature_id: id,
        label: 'Parcel ' + id, bbox: [0, 0, 1, 1], area: 15}));
    const directory = rememberObjects(rememberObjects([], rows), [rows[4]]);
    assert.equal(directory.length, 15);
    assert.equal(directory.at(-1).ref, '@5');
    const state = {search: {currentResult: {id: '2', dataproduct_id: 'parcels', id_field_name: 't_id'}}, layers: {flat: []}};
    assert.equal(selectedObject(state), null);
    state.layers.flat.push({id: 'searchselection', features: [{id: 'searchmarker'}]});
    const {objects, active} = objectContext(directory, selectedObject(state), 'Zoom @1', []);
    assert.equal(active, '@3');
    assert.equal(objects.length, 10);
    assert.deepEqual(objects.find(row => row.ref === '@1'), {ref: '@1', filter: 'parcels', label: 'Parcel 0',
        id_field_name: 't_id', feature_id: '0'});
});

test('an obsolete selection blocks only dependent results and actions', async() => {
    const executed = [];
    const result = await runConversation({...options, selectionCurrent: () => false,
        fetchImpl: async() => Response.json({pending: [{id: 'a'}, {id: 'b'}, {id: 'c'}], results: [
            {intent: 1, pending_id: 'a', uses_selection: true, command: point},
            {intent: 2, pending_id: 'b', uses_selection: true, proposal: {type: 'add_layer'}},
            {intent: 3, command: {type: 'get_visible_layers'}}
        ]}),
        executeCommand(command) {
            executed.push(command.type);
            return {total: 0};
        }
    });
    assert.deepEqual(executed, ['get_visible_layers']);
    assert.deepEqual(result.pending, [{id: 'c'}]);
    assert.equal(result.results[0].error, 'invalidSelection');
    assert.equal(result.results[1].proposal, undefined);
});

test('an empty polygon query never reports checking a point', () => {
    const data = {type: 'feature_results', dataset_id: 'test.reserves', features: [], numberMatched: 0, partial: false};
    const {answer} = presentTurn(locale, {results: [{polygon: 'Testort', data}]}, 1);
    assert.match(answer, /Keine Treffer.*Fläche/);
    assert.doesNotMatch(answer, /Punkt/);
});
