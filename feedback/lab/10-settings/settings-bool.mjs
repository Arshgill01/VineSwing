import { FormFieldType } from './node_modules/@devvit/protos/json/devvit/ui/form_builder/v1alpha/type.js';
import { cleanAppSettings } from './node_modules/@devvit/settings/SettingsClient.js';

globalThis.devvit = {
  settings: {
    app: [
      { name: 'enabled', type: 'boolean' },
      { name: 'maxTokens', type: 'number' },
    ],
  },
};

function read(stringValue, kind) {
  const name = kind === 'boolean' ? 'enabled' : 'maxTokens';
  const response = {
    appSettings: {
      settings: {
        [name]: { fieldType: FormFieldType.STRING, stringValue },
      },
    },
  };
  cleanAppSettings(response);
  const field = response.appSettings.settings[name];
  return {
    stringValue,
    fieldType: field.fieldType,
    boolValue: field.boolValue,
    numberValue: field.numberValue,
  };
}

const rows = [
  read('false', 'boolean'),
  read('true', 'boolean'),
  read('0', 'boolean'),
  read('', 'boolean'),
  read('150', 'number'),
  read('nope', 'number'),
];
console.log(JSON.stringify(rows, (_key, value) => (
  typeof value === 'number' && Number.isNaN(value) ? 'NaN' : value
)));
