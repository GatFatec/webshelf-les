# Flow Runner

Automates the full user/admin flow without unittest.

## Run

From the project root:

```bash
python tests/flow_runner.py --mode all
```

You can also run only part of the flow:

```bash
python tests/flow_runner.py --mode user
python tests/flow_runner.py --mode admin

## UI Runners (Selenium)

Interactive menus that open the browser and run steps:

```bash
python tests/run_user_ui.py
python tests/run_admin_ui.py
```
```

## Report

A JSON report is written to:

```
tests/flow_report.json
```

You can change it with:

```bash
python tests/flow_runner.py --mode all --report tests/my_report.json

## Notes

- If no promotional coupon is available, the flow continues without coupon and logs a warning in the report.
- If the customer already has 5 cards, the flow reuses an existing card instead of attempting a new one.
- To run the script, always prefix with `python` (e.g., `python tests/flow_runner.py --mode admin`).
```
