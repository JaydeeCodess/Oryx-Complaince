# HRS — HR Management System

A complete, dark-themed HR Management System built with HTML, CSS, and vanilla JavaScript.

## Project Structure

```
hrs-project/
├── index.html              ← Main entry point (open this in browser)
├── css/
│   └── styles.css          ← All styles (variables, components, layout, responsive)
└── js/
    ├── data.js             ← Database: employees, departments, branches, attendance, leaves, payroll, visas
    ├── core.js             ← Navigation, toast, login/logout, modal open/close
    ├── dashboard.js        ← Dashboard widgets, self sign-in/out, populate selects
    ├── employees.js        ← Employee list/grid, add employee (3-step form), filters
    ├── departments-branches.js  ← Dept and branch CRUD
    ├── attendance.js       ← Attendance overview, daily entry, reports
    ├── leaves.js           ← Leave requests: pending, all, apply, leave types
    ├── payroll.js          ← Payroll table, payslips, run payroll
    ├── calendar.js         ← Calendar grid, events, add event
    ├── visa.js             ← Visa tracker, alerts, notifications, renewal
    └── init.js             ← App bootstrap (modal click handlers, login keydown)

## Pages / Sections

| Page         | Description                                              |
|--------------|----------------------------------------------------------|
| Login        | Auth screen (demo: any email + any password)             |
| Dashboard    | Stats, visa alerts, attendance chart, leave requests     |
| Employees    | Table view, card view, multi-step add employee form      |
| Departments  | Department cards with headcount and manager              |
| Branches     | Office locations                                         |
| Attendance   | Weekly overview, daily entry, reports                    |
| Leave Requests | Pending/all requests, apply form, leave types          |
| Payroll      | Payroll table, payslips, run payroll                     |
| Calendar     | Monthly calendar with events and approved leaves         |
| Visa Tracker | All visas, expiring soon, add record, renewal history    |
| Settings     | Company settings, my profile, system info                |

## How to Run

Simply open `index.html` in any modern browser. No server or build tools required.
All data is in-memory (resets on page refresh).
```
