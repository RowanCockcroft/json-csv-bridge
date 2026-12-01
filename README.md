# JSON CSV Bridge

A dependency-free converter for flat JSON arrays and CSV files. Strings, numbers, booleans, and null values are preserved in JSON output.

## Usage

```sh
node index.js to-csv input.json output.csv
node index.js to-json input.csv output.json
```

Only flat objects are supported. Nested objects and CSV rows with inconsistent columns are rejected.

## Test

```sh
npm test
```

## License

MIT
