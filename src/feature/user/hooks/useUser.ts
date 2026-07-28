import { useQuery } from '@tanstack/react-query';
import { getUser } from '../services/userService';

export function useUser() {
  return useQuery({
    queryKey: ['user'],
    queryFn: getUser,
  });
}
