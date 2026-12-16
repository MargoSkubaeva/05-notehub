import css from './ErrorMessage.module.css';

export default function ErrorMessage() {
  return (
    <p className={css.error} role="alert">
      Something went wrong. Please try again.
    </p>
  );
}
