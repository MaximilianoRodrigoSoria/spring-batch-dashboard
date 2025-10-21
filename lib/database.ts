import type { BatchServer } from './types';

const DB_NAME = 'SpringBatchDashboard';
const DB_VERSION = 1;
const SERVERS_STORE = 'servers';

/**
 * Clase para gestionar la base de datos IndexedDB local
 */
export class LocalDatabase {
  private db: IDBDatabase | null = null;

  /**
   * Inicializa la conexión a la base de datos
   */
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        reject(new Error('Error al abrir la base de datos'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Crear almacén de servidores si no existe
        if (!db.objectStoreNames.contains(SERVERS_STORE)) {
          const serverStore = db.createObjectStore(SERVERS_STORE, { 
            keyPath: 'id' 
          });
          
          // Crear índices para búsqueda eficiente
          serverStore.createIndex('name', 'name', { unique: false });
          serverStore.createIndex('enabled', 'enabled', { unique: false });
          serverStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
    });
  }

  /**
   * Obtiene todos los servidores
   */
  async getAllServers(): Promise<BatchServer[]> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([SERVERS_STORE], 'readonly');
      const store = transaction.objectStore(SERVERS_STORE);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        reject(new Error('Error al obtener los servidores'));
      };
    });
  }

  /**
   * Obtiene un servidor por ID
   */
  async getServer(id: string): Promise<BatchServer | null> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([SERVERS_STORE], 'readonly');
      const store = transaction.objectStore(SERVERS_STORE);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        reject(new Error('Error al obtener el servidor'));
      };
    });
  }

  /**
   * Obtiene todos los servidores habilitados
   */
  async getEnabledServers(): Promise<BatchServer[]> {
    const allServers = await this.getAllServers();
    return allServers.filter(server => server.enabled);
  }

  /**
   * Agrega un nuevo servidor
   */
  async addServer(server: BatchServer): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([SERVERS_STORE], 'readwrite');
      const store = transaction.objectStore(SERVERS_STORE);
      const request = store.add(server);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(new Error('Error al agregar el servidor'));
      };
    });
  }

  /**
   * Actualiza un servidor existente
   */
  async updateServer(server: BatchServer): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([SERVERS_STORE], 'readwrite');
      const store = transaction.objectStore(SERVERS_STORE);
      const request = store.put(server);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(new Error('Error al actualizar el servidor'));
      };
    });
  }

  /**
   * Elimina un servidor
   */
  async deleteServer(id: string): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([SERVERS_STORE], 'readwrite');
      const store = transaction.objectStore(SERVERS_STORE);
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(new Error('Error al eliminar el servidor'));
      };
    });
  }

  /**
   * Elimina todos los servidores
   */
  async clearServers(): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([SERVERS_STORE], 'readwrite');
      const store = transaction.objectStore(SERVERS_STORE);
      const request = store.clear();

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(new Error('Error al limpiar los servidores'));
      };
    });
  }

  /**
   * Cuenta el total de servidores
   */
  async countServers(): Promise<number> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([SERVERS_STORE], 'readonly');
      const store = transaction.objectStore(SERVERS_STORE);
      const request = store.count();

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(new Error('Error al contar los servidores'));
      };
    });
  }

  /**
   * Busca servidores por nombre
   */
  async searchServersByName(searchTerm: string): Promise<BatchServer[]> {
    const allServers = await this.getAllServers();
    const lowerSearch = searchTerm.toLowerCase();
    
    return allServers.filter(server => 
      server.name.toLowerCase().includes(lowerSearch) ||
      server.description.toLowerCase().includes(lowerSearch)
    );
  }

  /**
   * Exporta todos los servidores a JSON
   */
  async exportServers(): Promise<string> {
    const servers = await this.getAllServers();
    return JSON.stringify(servers, null, 2);
  }

  /**
   * Importa servidores desde JSON
   */
  async importServers(jsonData: string, merge: boolean = false): Promise<number> {
    try {
      const servers: BatchServer[] = JSON.parse(jsonData);
      
      if (!Array.isArray(servers)) {
        throw new Error('El formato JSON no es válido');
      }

      // Si no es merge, limpiar primero
      if (!merge) {
        await this.clearServers();
      }

      // Agregar cada servidor
      let count = 0;
      for (const server of servers) {
        try {
          // Validar que tenga los campos requeridos
          if (!server.id || !server.name || !server.baseUrl) {
            console.warn('Servidor inválido:', server);
            continue;
          }

          if (merge) {
            // Si existe, actualizar; si no, agregar
            const existing = await this.getServer(server.id);
            if (existing) {
              await this.updateServer(server);
            } else {
              await this.addServer(server);
            }
          } else {
            await this.addServer(server);
          }
          count++;
        } catch (error) {
          console.error('Error al importar servidor:', server, error);
        }
      }

      return count;
    } catch (error) {
      throw new Error('Error al importar servidores: ' + (error as Error).message);
    }
  }

  /**
   * Cierra la conexión a la base de datos
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

// Instancia singleton
let dbInstance: LocalDatabase | null = null;

/**
 * Obtiene la instancia singleton de la base de datos
 */
export function getDatabase(): LocalDatabase {
  if (!dbInstance) {
    dbInstance = new LocalDatabase();
  }
  return dbInstance;
}

/**
 * Migra datos desde localStorage a IndexedDB (solo se ejecuta una vez)
 */
export async function migrateFromLocalStorage(): Promise<number> {
  const STORAGE_KEY = 'batch-servers';
  const MIGRATION_KEY = 'batch-servers-migrated';

  // Verificar si ya se migró
  if (localStorage.getItem(MIGRATION_KEY) === 'true') {
    return 0;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(MIGRATION_KEY, 'true');
      return 0;
    }

    const servers: BatchServer[] = JSON.parse(stored);
    const db = getDatabase();
    await db.init();

    let count = 0;
    for (const server of servers) {
      try {
        await db.addServer(server);
        count++;
      } catch (error) {
        console.error('Error al migrar servidor:', server, error);
      }
    }

    // Marcar como migrado
    localStorage.setItem(MIGRATION_KEY, 'true');
    
    // Opcional: limpiar localStorage
    // localStorage.removeItem(STORAGE_KEY);

    return count;
  } catch (error) {
    console.error('Error en la migración:', error);
    return 0;
  }
}
