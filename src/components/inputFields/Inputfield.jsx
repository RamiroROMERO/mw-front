import { useState } from 'react'
import { Input } from 'reactstrap'
import { InputLabel } from '@Components/inputLabel';
import { PasswordToggle } from './PasswordToggle';

export const InputField = ({ name, label = "", value, onChange, type = "text", feedbackText = undefined, bold = false, ...rest }) => {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  return (
    <InputLabel label={label} feedbackText={feedbackText} bold={bold} >
      <Input
        bsSize="sm"
        value={value}
        id={name}
        name={name}
        onChange={onChange}
        type={isPassword && visible ? 'text' : type}
        style={{ resize: "none", boxShadow: "0 0 5px rgba(0, 0, 0, 0.1)", paddingRight: isPassword ? (rest.invalid ? 60 : 36) : undefined }}
        // style={{ resize: "none", boxShadow: "0 0 5px rgba(0, 0, 0, 0.1)" }}
        className={bold ? "fw-bold" : ""}
        {...rest}
      />
      {isPassword && <PasswordToggle visible={visible} shifted={!!rest.invalid} onToggle={() => setVisible((v) => !v)} />}
    </InputLabel>
  )
};
