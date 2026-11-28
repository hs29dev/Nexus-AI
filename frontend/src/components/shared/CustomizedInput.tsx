type Props = {
  name: string;
  type: 'text' | 'email' | 'password';
  label: string;
  autoComplete?: string;
  minLength?: number;
};

const CustomizedInput = ({ name, type, label, autoComplete, minLength }: Props) => (
  <label className="form-field">
    <span>{label}</span>
    <input
      autoComplete={autoComplete}
      minLength={minLength}
      name={name}
      required
      type={type}
    />
  </label>
);

export default CustomizedInput;
