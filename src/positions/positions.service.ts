import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket } from 'mysql2';

@Injectable()
export class PositionsService {
  constructor(private readonly db: DatabaseService) {}

  private pool = () => this.db.getPool();

  // Get all positions
  async findAll() {
    const [rows] = await this.pool().query<RowDataPacket[]>('SELECT * FROM positions');
    return rows;
  }

  // Get one position by position_id
  async findOne(position_id: number) {
    const [rows] = await this.pool().query<RowDataPacket[]>(
      'SELECT * FROM positions WHERE position_id = ?',
      [position_id],
    );
    return rows[0];
  }

  // Create new position
  async create(data: { position_code: string; position_name: string; user_id: number }) {
    const { position_code, position_name, user_id } = data;

    if (!position_code || !position_name || !user_id) {
      throw new BadRequestException('position_code, position_name, and user_id are required');
    }

    const [result]: any = await this.pool().query(
      'INSERT INTO positions (position_code, position_name, id) VALUES (?, ?, ?)',
      [position_code, position_name, user_id],
    );

    return {
      position_id: result.insertId,
      position_code,
      position_name,
      id: user_id,
    };
  }

  // Update existing position
  async update(position_id: number, data: { position_code?: string; position_name?: string }) {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.position_code) {
      fields.push('position_code = ?');
      values.push(data.position_code);
    }
    if (data.position_name) {
      fields.push('position_name = ?');
      values.push(data.position_name);
    }

    if (fields.length === 0) throw new BadRequestException('Nothing to update');

    values.push(position_id);
    const sql = `UPDATE positions SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE position_id = ?`;
    await this.pool().query(sql, values);

    return { message: 'Position Updated Successfully' };
  }

  // Delete position
  async remove(position_id: number) {
    await this.pool().query('DELETE FROM positions WHERE position_id = ?', [position_id]);
    return { message: 'Position Deleted Successfully' };
  }
}
