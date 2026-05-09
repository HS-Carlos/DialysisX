import {apiConfig} from '../../config/apiConfig';
import {MemoryStore} from '../store/MemoryStore';
import {SecureAuthStore} from '../store/SecureAuthStore';
import {ApiClient} from './ApiClient';
import {AuthenticatedApiClient} from './AuthenticatedApiClient';

export const apiClient = new ApiClient(apiConfig.dialysisApiBaseUrl);
export const gameApiClient = new ApiClient(apiConfig.gameApiBaseUrl);
export const memoryStore = new MemoryStore();
export const secureAuthStore = new SecureAuthStore();

export const authenticatedApiClient = new AuthenticatedApiClient(apiClient, memoryStore, secureAuthStore,);
export const authenticatedGameApiClient = new AuthenticatedApiClient(gameApiClient, memoryStore, secureAuthStore,);
