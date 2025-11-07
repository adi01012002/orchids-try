import { apiRequest } from './api';

export const pgApi = {
  // Get all PG listings
  getListings: () => apiRequest('/pg-listings'),
  
  // Get a single PG listing by ID
  getListingById: (id: string) => apiRequest(`/pg-listings/${id}`),
  
  // Create a new PG listing
  createListing: (data: any) => 
    apiRequest('/pg-listings', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  // Update a PG listing
  updateListing: (id: string, data: any) =>
    apiRequest(`/pg-listings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  // Delete a PG listing
  deleteListing: (id: string) =>
    apiRequest(`/pg-listings/${id}`, {
      method: 'DELETE',
    }),
    
  // Get listings by owner
  getOwnerListings: (ownerId: string) => 
    apiRequest(`/pg-listings/owners/${ownerId}/listings`),
};
