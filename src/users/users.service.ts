import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  private validCivilStatus = ['single', 'married', 'widowed', 'divorced'];

  async createUser(
    username: string,
    password: string,
    birthdate: string,
    civil_status: string,
    role = 'user',
  ) {
    if (!username || !password || !birthdate || !civil_status) {
      throw new BadRequestException('All fields are required');
    }

    if (!this.validCivilStatus.includes(civil_status)) {
      throw new BadRequestException(
        `civil_status must be one of: ${this.validCivilStatus.join(', ')}`,
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    try {
      const [result] = await this.pool().execute<OkPacket>(
        'INSERT INTO users (username, password, birthdate, civil_status, role) VALUES (?, ?, ?, ?, ?)',
        [username, hashed, birthdate, civil_status, role],
      );

      return { id: result.insertId, username, birthdate, civil_status, role };
    } catch (err: any) {
      console.error(err);
      if (err.code === 'ER_DUP_ENTRY') {
        throw new BadRequestException('Username already exists');
      }
      throw new BadRequestException('Database error: ' + err.message);
    }
  }

  async findByUsername(username: string) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, password, role, birthdate, civil_status FROM users WHERE username = ?',
      [username],
    );
    return rows[0];
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, role, birthdate, civil_status, created_at FROM users WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, role, birthdate, civil_status, created_at FROM users',
    );
    return rows;
  }

  async updateUser(id: number, partial: any) {
    const fields: string[] = [];
    const values: any[] = [];

    if (partial.username) {
      fields.push('username = ?');
      values.push(partial.username);
    }
    if (partial.password) {
      const hashed = await bcrypt.hash(partial.password, 10);
      fields.push('password = ?');
      values.push(hashed);
    }
    if (partial.birthdate) {
      fields.push('birthdate = ?');
      values.push(partial.birthdate);
    }
    if (partial.civil_status) {
      if (!this.validCivilStatus.includes(partial.civil_status)) {
        throw new BadRequestException(
          `civil_status must be one of: ${this.validCivilStatus.join(', ')}`,
        );
      }
      fields.push('civil_status = ?');
      values.push(partial.civil_status);
    }
    if (partial.role) {
      fields.push('role = ?');
      values.push(partial.role);
    }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    try {
      await this.pool().execute(sql, values);
      return this.findById(id);
    } catch (err: any) {
      console.error(err);
      throw new BadRequestException('Database error: ' + err.message);
    }
  }

  async deleteUser(id: number) {
    try {
      const [res] = await this.pool().execute<OkPacket>('DELETE FROM users WHERE id = ?', [id]);
      return res.affectedRows > 0;
    } catch (err: any) {
      console.error(err);
      throw new BadRequestException('Database error: ' + err.message);
    }
  }
}
