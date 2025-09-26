import Dexie, { Table } from 'dexie';
import { z } from 'zod';
export interface FileMetadata {
  name: string;
  type: string;
  size: number;
  lastModified: number;
  hash: string;
}
export interface FormDataRecord {
  id?: number;
  userId: string;
  formValues: Record<string, any>;
  files: Record<string, FileMetadata>;
  lastSaved: Date;
}
export class DoctorDatabase extends Dexie {
  formData!: Table<FormDataRecord>;
  constructor() {
    super('DoctorDatabase');
    this.version(1).stores({
      formData: '++id, userId'
    });
  }
}
export const db = new DoctorDatabase();
export async function saveFormData(userId: string, formValues: Record<string, any>, files: Record<string, FileMetadata>): Promise<Date> {
  const lastSaved = new Date();
  // Check if the user already has a record
  const existingRecord = await db.formData.where({
    userId
  }).first();
  if (existingRecord) {
    await db.formData.update(existingRecord.id!, {
      formValues,
      files,
      lastSaved
    });
  } else {
    await db.formData.add({
      userId,
      formValues,
      files,
      lastSaved
    });
  }
  return lastSaved;
}
export async function getFormData(userId: string): Promise<FormDataRecord | undefined> {
  return await db.formData.where({
    userId
  }).first();
}
export async function clearFormData(userId: string): Promise<void> {
  const existingRecord = await db.formData.where({
    userId
  }).first();
  if (existingRecord) {
    await db.formData.delete(existingRecord.id!);
  }
}
export async function checkRegistrationStatus(userId: string): Promise<boolean> {
  // Check if user has already submitted the form
  const key = `registration_completed_${userId}`;
  return localStorage.getItem(key) === 'true';
}
export async function markRegistrationComplete(userId: string): Promise<void> {
  // Mark that the user has completed registration
  const key = `registration_completed_${userId}`;
  localStorage.setItem(key, 'true');
}