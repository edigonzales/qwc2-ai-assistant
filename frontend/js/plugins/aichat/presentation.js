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

export function actionLabel(LocaleUtils, name, data) {
    switch (name) {
    case 'add_layer':
        if (!data.enabled) return LocaleUtils.tr('aichat.error.mapAction');
        return data.changed === false ? LocaleUtils.tr('aichat.alreadyActive', data.title, data.enabled, data.total) :
            LocaleUtils.tr('aichat.layerShown', data.title, data.enabled, data.total);
    case 'remove_layer': return data.removed === true ? LocaleUtils.tr('aichat.layerRemoved', data.title) :
        LocaleUtils.tr('aichat.error.mapAction');
    case 'zoom_to_extent':
    case 'zoom_to_point': return data.label ? LocaleUtils.tr('aichat.objectShown', data.label, data.scale) :
        LocaleUtils.tr('aichat.centered', data.center[0], data.center[1], data.scale);
    case 'get_map_state': {
        const view = LocaleUtils.tr('aichat.mapState', data.theme.title, data.center.join(', '), data.crs, data.scale);
        return data.extent ? view + '\n' + LocaleUtils.tr('aichat.mapExtent', data.extent.map(Math.round).join(', ')) : view;
    }
    case 'get_visible_layers': return data.total ?
        LocaleUtils.tr('aichat.visibleLayers', data.total, data.layers.map(layer => layer.title).join(', ')) :
        LocaleUtils.tr('aichat.noVisibleLayers');
    default: return '';
    }
}

function shorten(text, limit) {
    return text.length <= limit ? text : text.slice(0, limit - 1) + '…';
}

export function presentTurn(LocaleUtils, response, turn, followUp = []) {
    const nextPending = (response.pending || []).map(item => followUp.find(previous =>
        previous.goal === item.goal && previous.target === item.target && previous.query === item.query) ?? item);
    const answers = [];
    const multipleLists = response.results.filter(({data}) => data?.layers?.length || data?.candidates?.length).length > 1;
    let presented;
    let objectRows;
    let issue;
    let confirmations = 0;
    // Reserve space for every result before descriptions and attribute lists can fill the reply.
    const limit = Math.floor((limits.replyLength + 1) / Math.max(1, response.results.length)) - 1;
    for (const result of response.results) {
        const {intent, data, command, outcome, clarification, error, target, query, alternative, point} = result;
        const search = data?.query || query;
        const subject = multipleLists ? search || target : null;
        const lines = [];
        if (target && target !== data?.id && target.toLowerCase() !== search?.toLowerCase()) {
            lines.push(shorten(target, Math.floor(limit / 5)));
        }
        if (search) lines.push(shorten(search, Math.floor(limit / 5)));
        if (error) {
            issue ||= error;
            lines.push(errorLabel(LocaleUtils, error));
        }
        if (command && !error) {
            if (outcome) {
                lines.push(actionLabel(LocaleUtils, command.type, outcome));
                confirmations++;
            } else {
                lines.push(LocaleUtils.tr('aichat.error.mapAction'));
            }
        }
        if (alternative) lines.push(LocaleUtils.tr('aichat.alternative', alternative));
        if (point) {
            const label = shorten(point.label || '', Math.floor(limit / 6));
            lines.push([label, 'LV95 ' + point.easting + ' / ' + point.northing].filter(Boolean).join(' · '));
        }
        if (result.dataset_id && data?.type !== 'feature_results') lines.push(result.dataset_id);
        if (data?.type === 'layer_results') {
            const goal = clarification?.pending?.goal;
            const action = goal === 'query_features' ? null : goal === 'remove_layer' ? goal : 'add_layer';
            const choice = goal === action ? {turn, intent} : null;
            presented = [...(presented || []), ...data.layers.map(layer => ({...layer, action, choice, subject}))];
            if (data.ranking_error) lines.push(LocaleUtils.tr('aichat.rankingFailed'));
            if (data.layers.length) lines.push(LocaleUtils.tr('aichat.found', data.layers.length));
            else if (data.partial === false) lines.push(LocaleUtils.tr('aichat.noResults'));
            else if (!data.partial) lines.push(LocaleUtils.tr('aichat.incomplete'));
        } else if (data?.type === 'object_results') {
            objectRows = [...(objectRows || []), ...data.candidates.map(row => ({...row, intent, subject}))];
            if (!command) {
                if (data.candidates.length) lines.push(LocaleUtils.tr('aichat.objectsFound', data.candidates.length));
                else if (data.partial === false) lines.push(LocaleUtils.tr('aichat.noObjects'));
                else if (!data.partial) lines.push(LocaleUtils.tr('aichat.incomplete'));
            }
        } else if (['layer_details', 'layer', 'layergroup'].includes(data?.type)) {
            lines.push(data.title, data.id, data.description);
        } else if (data?.type === 'feature_results') {
            if (data.numberMatched === 0 && !data.partial) {
                lines.push(LocaleUtils.tr('aichat.noFeatures', data.dataset_id));
            } else {
                lines.push(LocaleUtils.tr('aichat.featuresFound', data.numberReturned, data.numberMatched, data.dataset_id));
            }
        }
        if (data?.partial) lines.push(LocaleUtils.tr('aichat.incomplete'));
        if (clarification) {
            lines.push(clarification.message);
            if (clarification.pending) nextPending.push({...clarification.pending, turn});
        }
        if (data?.type === 'feature_results') {
            for (const {properties} of data.features) {
                lines.push(Object.entries(properties || {}).map(([key, value]) => key + ' = ' + String(value)).join(', ') ||
                    LocaleUtils.tr('aichat.noAttributes'));
            }
        }
        answers.push(shorten(lines.filter(Boolean).join('\n') || LocaleUtils.tr('aichat.error.general'), limit));
    }
    const answer = answers.length ? answers.join('\n') : shorten(response.reply || '', limits.replyLength);
    return {answer, presented, objectRows, nextPending, confirmations, issue};
}
