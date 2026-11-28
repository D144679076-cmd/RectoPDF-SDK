---
title: Fill a form
description: List the fields of an AcroForm PDF, set text, checkbox and choice values with the Recto SDK, flatten the form, and export form data as FDF or XFDF. Setting values needs a Pro license.
---

# Fill a form

Read the fields with `editor.getFormFields()`, set values with `editor.setFieldValue(name, value)`, then save. Reading fields is free; **setting values needs a Pro license** (the call throws `feature 'set_text_field' requires a Pro license` otherwise).

## 1. List the fields

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/form.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

for (const f of editor.getFormFields()) {
  console.log(f.fullName, f.fieldType, JSON.stringify(f.value), f.readonly ? '(read-only)' : '', f.options);
}
```

Each `FormField` has `id`, `name`, `fullName`, `fieldType`, `value`, `checked`, `readonly`, `required`, `rect` (user space) and `options` for choice fields.

## 2. Set values

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/form.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

editor.setFieldValue('full_name', 'Nguyễn Văn An'); // text field
editor.setFieldValue('agree', 'true');               // checkbox: "true" or "Yes" checks it, anything else unchecks
editor.setFieldValue('country', 'VN');               // combo or list: the export value
console.log(editor.getFieldValue('full_name'));

const filled = editor.save();
console.log(filled.length);
```

Use the field's `fullName` (for example `person.first`) for nested fields. Values containing characters that the field's font lacks may not display; test with your own forms.

## 3. Flatten

Flattening turns the fields into plain page content so they can no longer be edited (Pro):

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/form.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

editor.raw.flatten_all_form_fields();
console.log(editor.save().length);
```

## 4. Export and import form data

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/form.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

const xfdf: string = editor.raw.export_xfdf();   // or editor.raw.export_fdf() for bytes
editor.raw.import_xfdf(xfdf);                    // apply values from XFDF (also import_fdf(bytes))
console.log(xfdf.length);
```

## Limits

- Only AcroForm fields are supported for filling. XFA forms can be detected (`editor.raw.is_xfa_form()`) and their data extracted (Enterprise).
- The engine can run field JavaScript, but it does not implement the Acrobat `AF*` formatting functions (`AFNumber_Format`, `AFDate_FormatEx`, ...), so number, date and percent formatting scripts do not run, and calculated fields are not recalculated. Values you set are stored as given.
- Encrypted files whose permissions forbid form filling reject the call with `Document permissions deny '...'`.
- `<pdf-editor>` has a **Forms** tool (Pro) that fills text, checkbox, radio and list fields with `setFormValue`; form JavaScript (formatting, calculations) is not run by the editor yet. See [the editor guide](../guide/pdf-editor).
