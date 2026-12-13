import {actionLabel} from './presentation.js';

export function numberedLayer(results, number) {
    return Number.isInteger(number) && number > 0 ? results[number - 1] ?? null : null;
}

function validCoordinates(coords, depth) {
    if (!Array.isArray(coords) || !coords.length) return false;
    if (depth > 0) return coords.every(part => validCoordinates(part, depth - 1));
    return coords.length >= 2 && coords.length <= 4 && coords.every(Number.isFinite);
}

export async function readObjectGeometry({filter, id_field_name: field, feature_id: id}, {fetchImpl = fetch} = {}) {
    if (!field || (typeof id !== 'string' && !Number.isSafeInteger(id)) ||
        typeof filter !== 'string' || !/^[A-Za-z0-9_][A-Za-z0-9_.:-]*$/.test(filter)) return null;
    const params = new URLSearchParams({filter: JSON.stringify([[field, '=', id]])});
    const response = await fetchImpl(`/api/data/v1/${filter}/?${params}`, {
        signal: AbortSignal.timeout(10000), redirect: 'error', credentials: 'omit'
    });
    if (!response.ok) return null;
    const data = await response.json();
    const crs = data?.crs?.properties?.name;
    if (!['EPSG:2056', 'urn:ogc:def:crs:EPSG::2056'].includes(crs) ||
        !Array.isArray(data.features) || data.features.length !== 1) return null;
    const feature = data.features[0];
    // A street's search key is a string in properties.id, independent of its numeric GeoJSON id.
    const key = feature?.properties?.[field];
    if ((typeof key !== 'string' && !Number.isSafeInteger(key)) || String(key) !== String(id)) return null;
    const {type, coordinates} = feature.geometry || {};
    const depths = {Point: 0, LineString: 1, MultiPoint: 1, Polygon: 2, MultiLineString: 2, MultiPolygon: 3};
    if (typeof type !== 'string' || !Object.hasOwn(depths, type) || !validCoordinates(coordinates, depths[type])) return null;
    return {type, coordinates};
}

export async function readLayerDetails(id, {signal, diagnostics, fetchImpl = fetch} = {}) {
    signal?.throwIfAborted();
    const timeout = AbortSignal.timeout(17000);
    const start = performance.now();
    let response;
    let data;
    try {
        response = await fetchImpl('/assistant-api/v1/geo', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', ...diagnostics?.headers()},
            body: JSON.stringify({name: 'get_layer_details', args: {id}}),
            redirect: 'error',
            signal: signal ? AbortSignal.any([signal, timeout]) : timeout
        });
        data = await response.json();
    } catch {
        signal?.throwIfAborted();
        throw new Error(response && !timeout.aborted ? 'invalidGeoResponse' : 'geoUnavailable');
    } finally {
        diagnostics?.record('geo.request', {tool: 'get_layer_details', status: response?.status, duration_ms: performance.now() - start});
    }
    signal?.throwIfAborted();
    if (!response.ok) throw new Error(typeof data?.detail === 'string' ? data.detail : 'geoUnavailable');
    return data;
}

export async function selectLayer(LocaleUtils, layer, detailsOnly, executeCommand, pending = [], options = {}) {
    const details = await readLayerDetails(layer.id, options);
    if (details.id !== layer.id) throw new Error('invalidGeoResponse');
    if (detailsOnly) return {details};
    const outcome = await executeCommand({type: layer.action, layer: details});
    options.signal?.throwIfAborted();
    if (layer.action === 'remove_layer' ? !outcome?.removed :
        layer.action === 'hide_layer' ? !outcome?.hidden : !outcome?.enabled) throw new Error('mapActionFailed');
    const choice = layer.choice;
    return {
        text: actionLabel(LocaleUtils, layer.action, outcome),
        pending: choice ? pending.filter(item => choice.id ? item.id !== choice.id :
            item.turn !== choice.turn || item.source_intent !== choice.intent) : pending
    };
}
