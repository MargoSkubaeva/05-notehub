import { useCallback, useState } from 'react';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';
import toast, { Toaster } from 'react-hot-toast';

import { fetchNotes, deleteNote } from '../../services/noteService';

import SearchBox from '../SearchBox/SearchBox';
import Pagination from '../Pagination/Pagination';
import NoteList from '../NoteList/NoteList';
import Modal from '../Modal/Modal';
import NoteForm from '../NoteForm/NoteForm';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';

import css from './App.module.css';

const PER_PAGE = 12;

export default function App() {
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const queryClient = useQueryClient();

  const { data, isPending, isError, isSuccess, isPlaceholderData } = useQuery({
    queryKey: ['notes', page, debouncedSearch],
    queryFn: () =>
      fetchNotes({
        page,
        perPage: PER_PAGE,
        search: debouncedSearch,
      }),
    placeholderData: keepPreviousData,
  });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  const debouncedSearchHandler = useDebouncedCallback((value: string): void => {
    setDebouncedSearch(value.trim());
    setPage(1);
  }, 500);

  const handleSearchChange = (value: string): void => {
    setSearch(value);
    debouncedSearchHandler(value);
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const openModal = (): void => {
    setIsModalOpen(true);
  };

  const closeModal = useCallback((): void => {
    setIsModalOpen(false);
  }, []);

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: async () => {
      if (notes.length === 1 && page > 1) {
        setPage((previousPage) => Math.max(1, previousPage - 1));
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
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={search} onChange={handleSearchChange} />

        {!isError && totalPages > 1 && page <= totalPages && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}

        <button type="button" className={css.button} onClick={openModal}>
          Create note +
        </button>
      </header>

      {isPending && <Loader />}

      {isError && <ErrorMessage />}

      {!isError && notes.length > 0 && (
        <NoteList notes={notes} onDelete={handleDelete} />
      )}

      {isSuccess && !isPlaceholderData && notes.length === 0 && (
        <p role="status">No notes found.</p>
      )}

      {isModalOpen && (
        <Modal onClose={closeModal}>
          <NoteForm onClose={closeModal} />
        </Modal>
      )}

      <Toaster position="top-right" />
    </div>
  );
}
