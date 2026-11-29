import { openDB } from 'idb';
import { emptySave, type SaveData } from './engine/progress';

const DB = 'maths-6e';
const STORE = 'save';
const KEY = 'main';
const FALLBACK_KEY = 'maths-6e-save';

const dbPromise = openDB(DB, 1, {
  upgrade(db) {
    db.createObjectStore(STORE);
  },
}).catch(() => null);

/** Demande à Safari de ne pas purger les données (accordé aux apps installées sur l'écran d'accueil). */
export async function requestPersistence(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch {
    // sans conséquence : les données restent, seulement sans garantie
  }
}

export async function loadSave(): Promise<SaveData> {
  try {
    const db = await dbPromise;
    const data = db ? await db.get(STORE, KEY) : JSON.parse(localStorage.getItem(FALLBACK_KEY) ?? 'null');
    return data ? { ...emptySave(), ...data } : emptySave();
  } catch {
    return emptySave();
  }
}

export async function writeSave(save: SaveData): Promise<void> {
  try {
    const db = await dbPromise;
    if (db) await db.put(STORE, save, KEY);
    else localStorage.setItem(FALLBACK_KEY, JSON.stringify(save));
  } catch {
    // l'écriture échouée ne doit jamais bloquer le jeu
  }
}
