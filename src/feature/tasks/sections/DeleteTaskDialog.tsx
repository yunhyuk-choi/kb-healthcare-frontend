import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/composite/FormField';

interface DeleteTaskDialogProps {
  taskId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting: boolean;
}

/**
 * Delete-confirmation modal. 제출 is enabled only when the typed value equals the
 * task id (requirement). Parent remounts this via `key` so the input resets per open.
 */
export function DeleteTaskDialog({
  taskId,
  open,
  onOpenChange,
  onConfirm,
  isDeleting,
}: DeleteTaskDialogProps) {
  const [value, setValue] = useState('');
  const matches = value === taskId;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="할 일 삭제"
      description={`삭제하려면 이 항목의 ID(${taskId})를 입력하세요.`}
    >
      <div className="flex flex-col gap-4">
        <FormField label="ID 확인" htmlFor="delete-confirm">
          <Input
            id="delete-confirm"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={taskId}
            autoFocus
            autoComplete="off"
          />
        </FormField>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isDeleting}>
            취소
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={!matches || isDeleting}>
            {isDeleting ? '삭제 중…' : '제출'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
