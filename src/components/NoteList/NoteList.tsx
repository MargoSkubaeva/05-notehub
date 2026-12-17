import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import type { Note } from '../../types/note';
import { deleteNote } from '../../services/noteService';

import css from './NoteList.module.css';

interface NoteListProps {
  notes: Note[];
  onLastNoteDeleted: () => void;
  isPlaceholderData: boolean;
}

export default function NoteList({
  notes,
  onLastNoteDeleted,
  isPlaceholderData,
}: NoteListProps) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: async () => {
      if (notes.length === 1) {
        onLastNoteDeleted();
      }

      await queryClient.invalidateQueries({
        queryKey: ['notes'],
      });

      toast.success('Note deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete note');
    },
  });

  const handleDelete = (id: string): void => {
    if (!deleteMutation.isPending && !isPlaceholderData) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <ul className={css.list}>
      {notes.map((note) => (
        <li key={note.id} className={css.listItem}>
          <h2 className={css.title}>{note.title}</h2>
          <p className={css.content}>{note.content}</p>

          <div className={css.footer}>
            <span className={css.tag}>{note.tag}</span>

            <button
              type="button"
              className={css.button}
              onClick={() => handleDelete(note.id)}
              disabled={deleteMutation.isPending || isPlaceholderData}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
