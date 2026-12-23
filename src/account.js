// Deleting an account on the user's own request (required by Google Play for apps with sign-up).
// A patient's records go with them. A doctor's diagnoses and prescriptions belong to their patients'
// records, so the doctor is stripped of everything personal and the rows stay under an empty name.
import crypto from 'node:crypto';
import { removeStored } from '#platform';
import { all, one, run, now, tx } from './db.js';

export const DELETED_NAME = 'O‘chirilgan foydalanuvchi';

export function deleteAccount(user) {
  const id = user.id, files = [];
  const drop = (rows) => files.push(...rows.map((r) => r.stored_name));
  tx(() => {
    drop(all('SELECT stored_name FROM user_photos WHERE user_id = ?', id));
    if (user.role === 'PATIENT') removePatient(id, user.phone, drop);
    else removeDoctor(id, drop);
  });
  for (const name of files) removeStored(name); // only after the rows are really gone
}

function removePatient(id, phone, drop) {
  const mine = '(SELECT id FROM consultations WHERE patient_id = ?)';
  for (const c of all('SELECT id FROM consultations WHERE patient_id = ?', id)) {
    run('DELETE FROM notifications WHERE link IN (?,?)', '#/doctor/c/' + c.id, '#/doctor/chat/' + c.id);
  }
  drop(all('SELECT stored_name FROM attachments WHERE owner_id = ? OR consultation_id IN ' + mine, id, id));
  run('DELETE FROM attachments WHERE owner_id = ? OR consultation_id IN ' + mine, id, id);
  run('DELETE FROM reviews WHERE patient_id = ?', id);
  run('DELETE FROM appointments WHERE patient_id = ?', id);
  run('DELETE FROM tickets WHERE user_id = ?', id);
  run('DELETE FROM med_courses WHERE patient_id = ?', id);
  run('DELETE FROM prescriptions WHERE consultation_id IN ' + mine, id);
  run('DELETE FROM diagnoses WHERE consultation_id IN ' + mine, id);
  run('DELETE FROM consultations WHERE patient_id = ?', id);
  run('DELETE FROM otp_codes WHERE phone = ?', phone);
  run('UPDATE audit_logs SET user_id = NULL, ip = NULL WHERE user_id = ?', id);
  run('DELETE FROM users WHERE id = ?', id); // profile, photo, sessions and notifications cascade
}

function removeDoctor(id, drop) {
  drop(all("SELECT stored_name FROM attachments WHERE owner_id = ? AND kind = 'LICENSE'", id));
  run("DELETE FROM attachments WHERE owner_id = ? AND kind = 'LICENSE'", id);
  // unfinished cases go back to the queue, booked visits are cancelled and the patient is told
  run("UPDATE consultations SET doctor_id = NULL, status = 'NEW', updated_at = ? WHERE doctor_id = ? AND status IN ('ASSIGNED','NEW','AI_DRAFTED')", now(), id);
  run('UPDATE consultations SET requested_doctor_id = NULL WHERE requested_doctor_id = ?', id);
  for (const a of all("SELECT patient_id FROM appointments WHERE doctor_id = ? AND status = 'BOOKED' AND start_at > ?", id, now())) {
    run('INSERT INTO notifications (user_id, type, content, link, created_at) VALUES (?,?,?,?,?)', a.patient_id, 'APPOINTMENT', 'Shifokor ilovadan chiqdi, qabulingiz bekor qilindi', '#/app/visits', now());
  }
  run("UPDATE appointments SET status = 'CANCELLED', cancelled_by = 'DOCTOR', updated_at = ? WHERE doctor_id = ? AND status = 'BOOKED' AND start_at > ?", now(), id, now());
  run('DELETE FROM tickets WHERE user_id = ?', id);
  run("UPDATE doctor_profiles SET license_number = ?, license_file_id = NULL, verification_status = 'BLOCKED', work_hours = '{}', note = NULL WHERE user_id = ?", 'DELETED-' + id, id);
  run('DELETE FROM user_photos WHERE user_id = ?', id);
  run('DELETE FROM refresh_tokens WHERE user_id = ?', id);
  run('DELETE FROM notifications WHERE user_id = ?', id);
  run('UPDATE audit_logs SET ip = NULL WHERE user_id = ?', id);
  run('UPDATE users SET full_name = ?, phone = ?, password_hash = ?, is_active = 0, updated_at = ? WHERE id = ?',
    DELETED_NAME, 'deleted:' + id, crypto.randomBytes(32).toString('hex'), now(), id);
  if (!one('SELECT 1 AS x FROM users WHERE id = ? AND is_active = 0', id)) throw new Error('account not removed');
}
