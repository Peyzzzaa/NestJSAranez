import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { PositionsService } from './positions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('positions')
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  // Get all positions
  @Get()
  findAll() {
    return this.positionsService.findAll();
  }

  // Get one position by ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.positionsService.findOne(+id);
  }

  // Create position — requires login
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() data: any, @Request() req: any) {
    const userId = req.user.userId; // from JWT
    return this.positionsService.create({ ...data, user_id: userId });
  }

  // Update position — requires login
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() data: any) {
    return this.positionsService.update(+id, data);
  }

  // Delete position — requires login
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.positionsService.remove(+id);
  }
}
