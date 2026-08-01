import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.userRepository.findOneBy({
      email: registerDto.email,
    });
    if (existingUser) throw new ConflictException('Email sudah terdaftar');
    if (!registerDto.password)
      throw new BadRequestException('Password harus diisi');

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = this.userRepository.create({
      email: registerDto.email,
      name: registerDto.name,
      password: hashedPassword,
    });

    await this.userRepository.save(user);
    const token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    return { message: 'Registrasi berhasil', accessToken: token };
  }

  async login(loginDto: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
      select: { id: true, email: true, name: true, password: true },
    });

    if (!user) throw new UnauthorizedException('Email/password salah');

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid)
      throw new UnauthorizedException('Email/password salah');

    const token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });
    return { message: 'Login berhasil', accessToken: token };
  }
}
