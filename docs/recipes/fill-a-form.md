# Fill a Form

Read form fields from a PDF and update their values before saving.

## List form fields

```typescript
import { WasmEditor } from 'pdf-core';

interface FormField {
  id: number;
  name: string;
  full_name: string;
  field_type: 'Tx' | 'Btn' | 'Ch';
  value: string;
  checked: boolean;
  rect: [number, number, number, number];
  options: string[];
}

const editor = WasmEditor.open(bytes);
const fields: FormField[] = JSON.parse(editor.get_form_fields());

fields.forEach(f => {
  console.log(`${f.full_name} (${f.field_type}) = "${f.value}"`);
});
```

Returns `[]` for PDFs that have no `/AcroForm` dictionary.

## Set field values

```typescript
// Text field
editor.set_field_value('FirstName', 'Alice');

// Checkbox — pass "true" or "Yes" to check
editor.set_field_value('AgreeToTerms', 'true');

// Combo / list box — pass the export value
editor.set_field_value('Country', 'US');
```

## Fill and save

```typescript
import { WasmEditor } from 'pdf-core';

async function fillAndSave(pdfUrl: string, formData: Record<string, string>): Promise<Uint8Array> {
  const bytes = new Uint8Array(await (await fetch(pdfUrl)).arrayBuffer());
  const editor = WasmEditor.open(bytes);

  for (const [name, value] of Object.entries(formData)) {
    editor.set_field_value(name, value);
  }

  const result = editor.save();
  editor.free();
  return result;
}

const filledPdf = await fillAndSave('/application-form.pdf', {
  FullName: 'Alice Smith',
  Email: 'alice@example.com',
  DateOfBirth: '1990-05-14',
  AgreeToTerms: 'true',
});

// Download
const blob = new Blob([filledPdf], { type: 'application/pdf' });
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = 'filled-form.pdf';
a.click();
```

## Read current value

```typescript
const currentValue = editor.get_field_value('Email');
console.log(currentValue); // "alice@example.com"
```

## React form UI

```tsx
import { useState } from 'react';
import { WasmEditor } from 'pdf-core';

interface FormField {
  name: string; field_type: string; value: string; checked: boolean; options: string[];
}

function PdfFormFiller({ bytes }: { bytes: Uint8Array }) {
  const [editor] = useState(() => WasmEditor.open(bytes));
  const [fields] = useState<FormField[]>(() => JSON.parse(editor.get_form_fields()));
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map(f => [f.name, f.value])),
  );

  function onChange(name: string, value: string) {
    setValues(v => ({ ...v, [name]: value }));
    editor.set_field_value(name, value);
  }

  function download() {
    const blob = new Blob([editor.save()], { type: 'application/pdf' });
    Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: 'filled.pdf',
    }).click();
  }

  return (
    <form onSubmit={e => { e.preventDefault(); download(); }}>
      {fields.map(field => (
        <div key={field.name} style={{ marginBottom: 8 }}>
          <label>{field.name}</label>
          {field.field_type === 'Btn' ? (
            <input
              type="checkbox"
              checked={values[field.name] === 'true'}
              onChange={e => onChange(field.name, e.target.checked ? 'true' : 'false')}
            />
          ) : field.field_type === 'Ch' ? (
            <select value={values[field.name]} onChange={e => onChange(field.name, e.target.value)}>
              {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          ) : (
            <input
              type="text"
              value={values[field.name]}
              onChange={e => onChange(field.name, e.target.value)}
            />
          )}
        </div>
      ))}
      <button type="submit">Download filled PDF</button>
    </form>
  );
}
```
