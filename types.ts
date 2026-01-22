
export enum FileStatus {
  SECURE = 'Seguro',
  SCANNING = 'Escaneando',
  THREAT = 'Ameaça',
  ENCRYPTED = 'Criptografado'
}

export interface SDFile {
  id: string;
  name: string;
  size: string;
  type: string;
  status: FileStatus;
  lastModified: string;
}

export interface StorageStats {
  used: number; // in GB
  total: number; // in GB
  threatsBlocked: number;
  uptime: string;
}
