# Minute Watch

[Open the dashboard](https://melvyncodes.github.io/log-anomaly-dashboard/). Use the timeline to see which source events produced an unusual error count. Open the editor to replace the synthetic sample or restore it.

Each line uses `MM:SS LEVEL message` within one UTC hour. The parser accepts INFO, WARN and ERROR, checks the whole excerpt, sorts by time and fills gaps between the earliest and latest minute with zero events. The first three minutes establish history. A minute is flagged when its error count exceeds the median of the previous three minutes by at least three. The sample flags minute 05 with three errors. Select any minute to inspect its baseline, threshold and raw records.

This static browser tool keeps at most 64,000 characters in page memory. It has no log collector, database or background alerts. Missing observations count as quiet minutes, so gaps in collection can distort the baseline. Counts reflect volume, without correcting for request traffic.

## Try it locally

Use Node 20+ and run `node --test`. For the browser run `python -m http.server 8000 --bind 127.0.0.1` here and open http://localhost:8000/. Read monitor.mjs for parsing and detection, app.mjs for drill-down and monitor.test.mjs for examples.

## Design references

[Grafana Explore](https://grafana.com/docs/grafana/latest/visualizations/explore/logs-integration/) inspired pairing time buckets with raw log lines. [Elastic Discover](https://www.elastic.co/docs/explore-analyze/discover) inspired drilling from an overview to a focused set of records. The count rule, data, implementation and compact minute selector are original.