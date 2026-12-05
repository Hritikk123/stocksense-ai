
import { TextField } from "@mui/material";

const AuthTextField = ({
  label,
  name,
  value,
  onChange,
  error,
  helperText,
  type = "text",
  autoComplete,
}) => {
  return (
    <TextField
      fullWidth
      label={label}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      error={Boolean(error)}
      helperText={helperText}
      autoComplete={autoComplete}
      margin="normal"
      required
    />
  );
};

export default AuthTextField;
