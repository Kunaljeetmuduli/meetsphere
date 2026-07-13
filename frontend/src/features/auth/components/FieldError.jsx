const FieldError = ({ message }) =>
  message ? <p className="text-xs font-medium text-destructive" role="alert">{message}</p> : null;

export default FieldError;

