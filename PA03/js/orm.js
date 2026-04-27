export class MemoryAdapter {
  constructor() {
    this.stores = new Map();
    this.counters = new Map();
  }

  async init(stores) {
    stores.forEach((store) => {
      if (!this.stores.has(store)) this.stores.set(store, new Map());
      if (!this.counters.has(store)) this.counters.set(store, 1);
    });
  }

  async insert(store, record) {
    const id = record.id ?? this.counters.get(store);
    this.counters.set(store, Math.max(this.counters.get(store), id + 1));
    const saved = { ...record, id };
    this.stores.get(store).set(id, saved);
    return { ...saved };
  }

  async update(store, id, changes) {
    const current = this.stores.get(store).get(id);
    if (!current) throw new Error("Registro no encontrado.");
    const saved = { ...current, ...changes, id };
    this.stores.get(store).set(id, saved);
    return { ...saved };
  }

  async delete(store, id) {
    return this.stores.get(store).delete(id);
  }

  async all(store) {
    return [...this.stores.get(store).values()].map((record) => ({ ...record }));
  }

  async clear(store) {
    this.stores.set(store, new Map());
    this.counters.set(store, 1);
  }
}

export class IndexedDBAdapter {
  constructor(name, version = 1) {
    this.name = name;
    this.version = version;
    this.db = null;
    this.stores = [];
  }

  async init(stores) {
    this.stores = stores;
    this.db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(this.name, this.version);
      request.onupgradeneeded = () => {
        const db = request.result;
        stores.forEach((store) => {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: "id", autoIncrement: true });
          }
        });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async insert(store, record) {
    return this.write(store, "readwrite", (objectStore) => objectStore.add(record));
  }

  async update(store, id, changes) {
    const current = await this.get(store, id);
    if (!current) throw new Error("Registro no encontrado.");
    const updated = { ...current, ...changes, id };
    await this.write(store, "readwrite", (objectStore) => objectStore.put(updated));
    return updated;
  }

  async delete(store, id) {
    await this.write(store, "readwrite", (objectStore) => objectStore.delete(id));
    return true;
  }

  async all(store) {
    return this.read(store, (objectStore) => objectStore.getAll());
  }

  async get(store, id) {
    return this.read(store, (objectStore) => objectStore.get(id));
  }

  async clear(store) {
    await this.write(store, "readwrite", (objectStore) => objectStore.clear());
  }

  async read(store, action) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(store, "readonly");
      const request = action(transaction.objectStore(store));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async write(store, mode, action) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(store, mode);
      const request = action(transaction.objectStore(store));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

export class ORM {
  constructor(adapter, stores) {
    this.adapter = adapter;
    this.stores = stores;
  }

  async init() {
    await this.adapter.init(this.stores);
    return this;
  }

  table(store) {
    if (!this.stores.includes(store)) throw new Error(`La tabla ${store} no existe.`);
    return new Repository(this.adapter, store);
  }
}

export class Repository {
  constructor(adapter, store) {
    this.adapter = adapter;
    this.store = store;
  }

  create(record) {
    return this.adapter.insert(this.store, {
      ...record,
      creadoEn: record.creadoEn || new Date().toISOString()
    });
  }

  update(id, changes) {
    return this.adapter.update(this.store, Number(id), {
      ...changes,
      actualizadoEn: new Date().toISOString()
    });
  }

  delete(id) {
    return this.adapter.delete(this.store, Number(id));
  }

  all() {
    return this.adapter.all(this.store);
  }

  async findById(id) {
    const records = await this.all();
    return records.find((record) => record.id === Number(id)) || null;
  }

  async where(predicate) {
    const records = await this.all();
    return records.filter(predicate);
  }

  clear() {
    return this.adapter.clear(this.store);
  }
}
