import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { UserService } from './user.service';

describe('UserService', () => {
  let userService: UserService;
  let userRepository: Repository<UserEntity>;

  const testUser = new UserEntity();
  testUser.id = 'user-uuid';
  testUser.email = 'test@user.com';

  const mockUserRepository = {
    create: jest.fn().mockResolvedValue(testUser),
    findOne: jest.fn().mockResolvedValue(testUser),
    save: jest.fn().mockResolvedValue(testUser),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    userService = module.get(UserService);
    userRepository = module.get(getRepositoryToken(UserEntity));
  });

  it('should be defined', () => {
    expect(userService).toBeDefined();
  });

  describe('findByIdOrFail', () => {
    it('should find by id a user', () => {
      expect(userService.findByIdOrFail(testUser.id)).resolves.toEqual(
        testUser,
      );
      expect(userRepository.findOne).toHaveBeenCalledTimes(1);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: testUser.id },
      });
    });

    it('should throw NotFoundException when user does not exist', () => {
      const repoSpy = jest
        .spyOn(userRepository, 'findOne')
        .mockResolvedValue(null);

      expect(userService.findByIdOrFail(testUser.id)).rejects.toThrow(
        NotFoundException,
      );
      expect(repoSpy).toHaveBeenCalledWith({
        where: { id: testUser.id },
      });
    });
  });

  describe('create', () => {
    it('should create a user', () => {
      const userData = {
        email: testUser.email,
      };

      expect(userService.create(userData)).resolves.toEqual(testUser);
      expect(userRepository.create).toHaveBeenCalledTimes(1);
      expect(userRepository.create).toHaveBeenCalledWith(userData);
      expect(userRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should throw ConflictException when user exist', () => {
      const userData = {
        email: testUser.email,
      };

      jest
        .spyOn(userRepository, 'save')
        .mockRejectedValueOnce(new Error('User exists'));

      expect(userService.create(userData)).rejects.toThrow(ConflictException);
      expect(userRepository.create).toHaveBeenCalledWith(userData);
    });
  });
});
