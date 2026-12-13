import limits from '../../../../shared/limits.json' with {type: 'json'};

export function errorLabel(LocaleUtils, code) {
    switch (code) {
    case 'cancelled': return LocaleUtils.tr('aichat.error.cancelled');
    case 'modelNotConfigured': return LocaleUtils.tr('aichat.error.config');
    case 'providerAuthentication': return LocaleUtils.tr('aichat.error.authentication');
    case 'providerRateLimit': return LocaleUtils.tr('aichat.error.rate');
    case 'providerToolSupport': return LocaleUtils.tr('aichat.error.toolSupport');
    case 'providerRejected': return LocaleUtils.tr('aichat.error.providerRejected');
    case 'invalidModelResponse': return LocaleUtils.tr('aichat.error.modelResponse');
    case 'chatTimeout':
    case 'requestTimeout':
    case 'providerTimeout': return LocaleUtils.tr('aichat.error.timeout');
    case 'providerUnavailable':
    case 'assistantUnavailable': return LocaleUtils.tr('aichat.error.unavailable');
    case 'chatLimit': return LocaleUtils.tr('aichat.error.limit');
    case 'pendingLimit': return LocaleUtils.tr('aichat.error.pendingLimit');
    case 'invalidSelection': return LocaleUtils.tr('aichat.error.selection');
    case 'requestTooLarge': return LocaleUtils.tr('aichat.error.size');
    case 'layerUnknown': return LocaleUtils.tr('aichat.error.layerUnknown');
    case 'layerNotOnMap': return LocaleUtils.tr('aichat.error.layerNotOnMap');
    case 'catalogUnavailable': return LocaleUtils.tr('aichat.error.catalog');
    case 'invalidCatalog': return LocaleUtils.tr('aichat.error.catalogResponse');
    case 'geoUnavailable':
    case 'locationUnavailable':
    case 'dataUnavailable': return LocaleUtils.tr('aichat.error.geo');
    case 'invalidGeoResponse':
    case 'invalidLocation':
    case 'invalidData': return LocaleUtils.tr('aichat.error.geoResponse');
    case 'datasetUnavailable': return LocaleUtils.tr('aichat.error.dataset');
    case 'mapNotReady': return LocaleUtils.tr('aichat.error.map');
    case 'themeChanged': return LocaleUtils.tr('aichat.error.theme');
    case 'invalidTool': return LocaleUtils.tr('aichat.error.invalidTool');
    case 'layerUnavailable':
    case 'definitionsUnavailable': return LocaleUtils.tr('aichat.error.definition');
    case 'mapActionFailed':
    case 'toolFailed': return LocaleUtils.tr('aichat.error.mapAction');
    default: return LocaleUtils.tr('aichat.error.general');
    }
}

function shorten(text, limit) {
    if (text.length <= limit) return text;
    return limit > 0 ? text.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, '') + '…' : '';
}

export function actionLabel(LocaleUtils, name, data, compact = false) {
    switch (name) {
    case 'add_layer':
        if (!data.enabled) return LocaleUtils.tr('aichat.error.mapAction');
        return data.changed === false ? LocaleUtils.tr('aichat.alreadyActive', data.title, data.enabled, data.total) :
            LocaleUtils.tr('aichat.layerShown', data.title, data.enabled, data.total);
    case 'hide_layer': return data.hidden === true ? LocaleUtils.tr('aichat.hidden', data.title) :
        LocaleUtils.tr('aichat.error.mapAction');
    case 'remove_layer': return data.removed === true ? LocaleUtils.tr('aichat.layerRemoved', data.title) :
        LocaleUtils.tr('aichat.error.mapAction');
    case 'zoom_to_extent':
    case 'zoom_to_point': return data.label ? LocaleUtils.tr('aichat.objectShown', data.label, data.scale) :
        LocaleUtils.tr('aichat.centered', data.center[0], data.center[1], data.scale);
    case 'get_map_state': {
        const title = compact ? shorten(data.theme.title, 100) : data.theme.title;
        const view = LocaleUtils.tr('aichat.mapState', title, data.center.join(', '), data.crs, data.scale);
        return data.extent ? view + '\n' + LocaleUtils.tr('aichat.mapExtent', data.extent.map(Math.round).join(', ')) : view;
    }
    case 'get_visible_layers':
        if (!data.total) return LocaleUtils.tr('aichat.noVisibleLayers');
        return compact ? LocaleUtils.tr('aichat.visibleLayerCount', data.total) :
            LocaleUtils.tr('aichat.visibleLayers', data.total, data.layers.map(layer => layer.title).join(', '));
    default: return '';
    }
}

function compactClarification(message) {
    const limit = 220;
    const end = message.lastIndexOf('. ') + 2;
    // A long address in a no-match reply can precede the actual follow-up question.
    if (message.length > limit && end > 1 && message.endsWith('?') && message.length - end < 80) {
        const question = message.slice(end);
        return shorten(message.slice(0, end - 2), limit - question.length - 1) + ' ' + question;
    }
    return shorten(message, limit);
}

export function metadataNotice(LocaleUtils, data) {
    return data.metadata_truncated === true ? LocaleUtils.tr('aichat.metadataTruncated') : '';
}

function fitAnswer(LocaleUtils, lines) {
    const join = entries => entries.filter(Boolean).join('\n');
    const full = join(lines.map(line => line.text));
    if (full.length <= limits.replyLength) return full;

    const notice = LocaleUtils.tr('aichat.answerTruncated');
    const budget = limits.replyLength - notice.length - 1;
    const selected = lines.map(line => line.compact);
    // Compact lines reserve the status and identity of each result.
    let length = join(selected).length;
    // A final bound also covers responses whose compact lines exceed the budget.
    for (let cap = 200; length > budget; cap = Math.floor(cap * 0.8)) {
        for (const [index, line] of selected.entries()) selected[index] = shorten(line, cap);
        length = join(selected).length;
    }
    // Restore full lines where they fit. Values precede context and long descriptions.
    const upgrades = lines.map((line, index) => ({...line, index})).sort((a, b) => a.priority - b.priority);
    for (const {text, priority, attributes, index} of upgrades) {
        const previous = selected[index];
        if (text === previous) continue;
        const occupied = previous.length + (previous ? 1 : 0);
        const space = budget - length + occupied - 1;
        if (space <= previous.length) continue;
        let value = text;
        if (text.length > space) {
            if (attributes) {
                value = '';
                for (const attribute of attributes) {
                    const separator = value ? ', ' : '';
                    if (value.length + separator.length + attribute.length <= space) value += separator + attribute;
                }
            } else if (priority === 3) {
                value = shorten(text, space);
            } else {
                continue;
            }
        }
        if (!value) continue;
        length += value.length + 1 - occupied;
        selected[index] = value;
    }
    return join([...selected, notice]);
}

export function pendingLayerLists(pending) {
    return pending.filter(item => item.list_id).map(({id, list_id: listId, goal, target, candidates, args}) => ({
        key: listId,
        subject: target,
        rows: candidates.map(layer => ({
            ...layer,
            action: goal === 'remove_layer' ? goal : goal === 'query_features' ? null :
                args?.visible === false ? 'hide_layer' : 'add_layer',
            choice: ['add_layer', 'set_layer_visibility', 'remove_layer'].includes(goal) ? {id} : null,
            selection: goal === 'query_features' ? {list_id: listId, candidate_id: layer.id} : null
        }))
    }));
}

export function presentTurn(LocaleUtils, response, turn, followUp = []) {
    const completed = new Set(response.results.filter(result => result.outcome && !result.error).map(result => result.pending_id));
    const nextPending = (response.pending ?? followUp).filter(item => !item.id || !completed.has(item.id)).map(item =>
        item.id ? item : followUp.find(previous => previous.goal === item.goal &&
            previous.target === item.target && previous.query === item.query) ?? item);
    const lines = [];
    const add = (text, compact = text, priority = 1, attributes) => {
        if (text) lines.push({text, compact, priority, attributes});
    };
    const multipleLists = response.results.filter(({data}) => data?.layers?.length || data?.candidates?.length).length > 1;
    let presented;
    let objectRows;
    let issue;
    let confirmations = 0;
    for (const result of response.results) {
        const {intent, data, command, outcome, clarification, error, target, query, alternative, point} = result;
        const search = data?.query || query;
        const subject = multipleLists ? search || target : null;
        const start = lines.length;
        const showTarget = target && target !== data?.id && target.toLowerCase() !== search?.toLowerCase();
        if (showTarget) add(target, shorten(target, 64), 2);
        if (search) add(search, showTarget ? '' : shorten(search, 64), 2);
        if (error) {
            issue ||= error;
            add(errorLabel(LocaleUtils, error));
        }
        if (command && !error) {
            if (outcome) {
                add(actionLabel(LocaleUtils, command.type, outcome), actionLabel(LocaleUtils, command.type, outcome, true));
                confirmations++;
            } else {
                add(LocaleUtils.tr('aichat.error.mapAction'));
            }
        }
        if (alternative) add(LocaleUtils.tr('aichat.alternative', alternative), '', 2);
        if (result.polygon) add(LocaleUtils.tr('aichat.polygon', result.polygon));
        if (point) {
            const coordinates = 'LV95 ' + point.easting + ' / ' + point.northing;
            add([point.label, coordinates].filter(Boolean).join(' · '), coordinates, 2);
        }
        if (result.dataset_id && data?.type !== 'feature_results') add(result.dataset_id);
        if (data?.type === 'layer_results') {
            const goal = clarification?.pending?.goal;
            const action = goal === 'query_features' ? null : goal === 'remove_layer' ? goal : 'add_layer';
            const choice = goal === action ? {turn, intent} : null;
            presented = [...(presented || []), ...data.layers.map(layer => ({...layer, action, choice, subject}))];
            if (data.ranking_error) add(LocaleUtils.tr('aichat.rankingFailed'));
            if (data.layers.length) add(LocaleUtils.tr('aichat.found', data.layers.length));
            else if (data.partial === false) add(LocaleUtils.tr('aichat.noResults'));
            else if (!data.partial) add(LocaleUtils.tr('aichat.incomplete'));
        } else if (data?.type === 'pending_layers') {
            if (data.ranking_error) add(LocaleUtils.tr('aichat.rankingFailed'));
            if (data.count) add(LocaleUtils.tr('aichat.found', data.count));
            else if (data.partial === false) add(LocaleUtils.tr('aichat.noResults'));
        } else if (data?.type === 'object_results') {
            if (!result.proposal) objectRows = [...(objectRows || []), ...data.candidates.map(row => ({...row, intent, subject, pendingId: result.pending_id}))];
            if (!command) {
                if (data.candidates.length) add(LocaleUtils.tr('aichat.objectsFound', data.candidates.length));
                else if (data.partial === false) add(LocaleUtils.tr('aichat.noObjects'));
                else if (!data.partial) add(LocaleUtils.tr('aichat.incomplete'));
            }
        } else if (['layer_details', 'layer', 'layergroup'].includes(data?.type)) {
            add(data.title, shorten(data.title || '', 80), 2);
            add(data.id);
            add(metadataNotice(LocaleUtils, data));
            add(data.description, '', 3);
        } else if (data?.type === 'areas') {
            const names = result.objects.map(row => row.label);
            data.values.forEach((value, index) => add(names[index] + ' · ' + value + ' m²'));
            if (data.larger !== undefined) {
                add(data.larger === null ? LocaleUtils.tr('aichat.equalArea') :
                    LocaleUtils.tr('aichat.larger', names[data.larger], data.difference));
            }
            add(data.dataset_id + ' · ' + data.field);
        } else if (data?.type === 'feature_results') {
            if (data.numberMatched === 0 && !data.partial) {
                add(result.polygon ? LocaleUtils.tr('aichat.noAreaFeatures', data.dataset_id) :
                    LocaleUtils.tr('aichat.noFeatures', data.dataset_id));
            } else {
                add(LocaleUtils.tr('aichat.featuresFound', data.numberReturned, data.numberMatched, data.dataset_id));
            }
        }
        if (data?.partial) add(LocaleUtils.tr('aichat.incomplete'));
        if (clarification) {
            add(clarification.message, compactClarification(clarification.message));
            // Legacy backends attach each new open task to its result.
            if (clarification.pending && nextPending.length < 8) nextPending.push({...clarification.pending, turn});
        }
        if (data?.type === 'feature_results') {
            for (const {properties} of data.features) {
                const attributes = Object.entries(properties || {}).map(([key, value]) => key + ' = ' + String(value));
                add(attributes.join(', ') || LocaleUtils.tr('aichat.noAttributes'), '', 0, attributes);
            }
        }
        if (lines.length === start) add(LocaleUtils.tr('aichat.error.general'));
    }
    const answer = lines.length ? fitAnswer(LocaleUtils, lines) : shorten(response.reply || '', limits.replyLength);
    return {answer, presented, objectRows, nextPending, confirmations, issue};
}
