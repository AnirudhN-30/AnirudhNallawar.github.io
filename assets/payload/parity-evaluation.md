# Stage 1 MJLab model-parity regression

- Qualification passed: **False**
- Episodes: 120
- Seeds: 42, 43, 44, 45, 46
- Failed checks: all_target_sequences_completed, all_arrivals_settled, collective_inside_envelope, body_rates_inside_envelope, takeover_collective_step_inside_envelope, takeover_body_rate_step_inside_envelope

| Category | Episodes | Target success | Settled | Crash | Numerical | Max thrust (N) | Max rate (rad/s) | Max cable (deg) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| hover | 5 | 100.0% | 0.0% | 0.0% | 0.0% | 18.57 | 2.12 | 9.79 |
| point_to_point | 60 | 6.7% | 0.0% | 0.0% | 0.0% | 25.17 | 3.90 | 16.30 |
| recovery | 40 | 65.0% | 0.0% | 0.0% | 0.0% | 21.01 | 4.07 | 23.15 |
| sequence | 15 | 0.0% | 0.0% | 0.0% | 0.0% | 20.77 | 2.95 | 26.61 |
