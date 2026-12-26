// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { IntlProvider } from 'react-intl';
import { InputField } from './Inputfield';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const messages = { 'button.showPassword': 'Ver', 'button.hidePassword': 'Ocultar', 'x.label': 'Clave' };
let root;
let host;

const show = (type) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root.render(
    <IntlProvider locale="es" messages={messages}>
      <InputField name="clave" label="x.label" type={type} value="secreta" onChange={() => { }} />
    </IntlProvider>
  ));
  return { input: host.querySelector('input'), button: () => host.querySelector('button') };
};

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('InputField de contraseña', () => {
  it('muestra y vuelve a ocultar la contraseña', () => {
    const { input, button } = show('password');
    expect(input.type).toBe('password');
    expect(button().title).toBe('Ver');
    act(() => button().click());
    expect(input.type).toBe('text');
    expect(button().title).toBe('Ocultar');
    act(() => button().click());
    expect(input.type).toBe('password');
  });

  it('los demás campos no llevan ojo', () => {
    expect(show('text').button()).toBeNull();
  });
});
