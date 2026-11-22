import { orderStatusRepository } from '../repositories/OrderStatusRepo.js';

export const orderStatusService = {
  async getAllOrderStatuses() {
    return orderStatusRepository.findAll();
  }
};