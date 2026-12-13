// QWC2 can retain currentResult after Identify removes the selection layer.
export function selectedObject(state) {
    const selected = state.search?.currentResult;
    if (!selected || !state.layers?.flat?.some(layer => layer.id === 'searchselection' &&
        layer.features?.some(feature => feature.id === 'searchmarker' || feature.styleName === 'marker'))) return null;
    return selected;
}

function identity(row) {
    return JSON.stringify([row.filter, row.id_field_name, String(row.feature_id)]);
}

export function rememberObjects(previous, rows) {
    const objects = new Map(previous.map(row => [identity(row), row]));
    for (const row of rows) {
        const {filter, id_field_name: field, feature_id: id} = row;
        if (!filter || filter.length > 200 || !/^[\w][\w.:-]*$/.test(filter) || !field || !/^[a-z_]\w{0,62}$/i.test(field) ||
            !(Number.isSafeInteger(id) || (typeof id === 'string' && id.trim() && id.length <= 256)) || !row.label) continue;
        const key = identity(row);
        const ref = objects.get(key)?.ref || '@' + (objects.size + 1);
        objects.delete(key);
        objects.set(key, {ref, filter, id_field_name: field, feature_id: String(id), label: row.label.slice(0, 160)});
    }
    return [...objects.values()];
}

export function objectContext(directory, selected, message, pending) {
    const native = selected && {filter: selected.dataproduct_id, id_field_name: selected.id_field_name,
        feature_id: selected.id, label: selected.text || selected.label};
    const current = native && directory.find(row => identity(row) === identity(native));
    const refs = new Set(message.match(/@[1-9]\d*/g));
    if (current) refs.add(current.ref);
    for (const item of pending) {
        if (item.args?.object) refs.add(item.args.object);
    }
    const words = text => text.toLowerCase().match(/[\p{L}\d]+/gu) || [];
    const tokens = new Set(words(message.replace(/@\d+/g, '')));
    const recent = directory.slice().reverse();
    const parcels = recent.filter(row => row.filter === 'ch.so.agi.av.grundstuecke.rechtskraeftig');
    const pair = parcels.length === 2 ? parcels.map(row => row.ref).reverse() : [];
    const named = [];
    for (const word of tokens) {
        const matches = recent.filter(row => words(row.label).includes(word));
        if (matches.length === 1) named.push(matches[0]);
    }
    const objects = [...new Set([...recent.filter(row => refs.has(row.ref)), ...recent.filter(row => pair.includes(row.ref)), ...named, ...recent])].slice(0, 10);
    const context = objects.length ? {objects, active: current?.ref} : {};
    if (pair.length === 2 && pair.every(ref => objects.some(row => row.ref === ref))) context.pair = pair;
    return context;
}
