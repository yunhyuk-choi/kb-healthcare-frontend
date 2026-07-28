import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { deleteTask } from '../services/taskService';
import { taskKeys } from './taskKeys';

/** Delete a task, invalidate the list cache, then redirect to /task. */
export function useDeleteTask() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list() });
      navigate('/task', { replace: true });
    },
  });
}
