// Ejecutar desde la raiz del repositorio: mongosh --file generate/import_mongo_seeds.js
// Solo inserta documentos ausentes: no borra ni sobrescribe cambios del usuario.
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('generate/seeds.json', 'utf8').replace(/^\uFEFF/, ''));
const target = db.getSiblingDB('alumni_db');
const keys = {
    alumni_cv: ['id_profile'],
    job_search_index: ['id_job'],
    application_timeline: ['id_application'],
    survey_responses: ['id_survey'],
    employability_metrics: ['year', 'faculty', 'degree']
};
// Validar las cinco colecciones y todas las claves antes de insertar.
const existing = target.getCollectionNames();
for (const [name, fields] of Object.entries(keys)) {
    if (!existing.includes(name)) throw new Error('Falta inicializar ' + name);
    if (!Array.isArray(data[name]) || !data[name].length) throw new Error('Sin datos: ' + name);
    const seen = new Set();
    for (const doc of data[name]) {
        if (fields.some(k => doc[k] == null)) throw new Error('Clave ausente en ' + name);
        const key = JSON.stringify(fields.map(k => doc[k]));
        if (seen.has(key)) throw new Error('Clave duplicada en ' + name + ': ' + key);
        seen.add(key);
    }
}
for (const [name, fields] of Object.entries(keys)) {
    const collection = target.getCollection(name);
    const ops = data[name].map(doc => ({updateOne: {
        filter: Object.fromEntries(fields.map(k => [k, doc[k]])),
        update: {$setOnInsert: doc},
        upsert: true
    }}));
    const result = collection.bulkWrite(ops, {ordered: true});
    printjson({collection: name, exported: data[name].length, inserted: result.upsertedCount,
        existing: result.matchedCount, total: collection.countDocuments({})});
}
print('Importacion MongoDB terminada correctamente.');
