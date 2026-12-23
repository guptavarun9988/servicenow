# Ticket Time Machine for ServiceNow Lux

Which handoff sent the ticket back, and what information was missing? Replay the incident and select **Show me where** to jump to a return transfer, reopening or hold.

**Scenario Replay** includes three simulations with fictional events. Start with VPN handoffs. Switch to **Show support hours** to see why 19h 15m on the calendar becomes 3h 15m within the example schedule. The illustrative Monday to Friday, 9 AM to 5 PM UTC schedule includes holds and ignores holidays. It does not calculate SLA consumption or effort.

**Live Replay** reads an incident you can access. Enter its number and select **Load replay**. Select an assignment period to jump to its start. The page uses the current ServiceNow session and read-only Table API requests. It does not create tickets or read journal text. The scenario explanations are authored examples. Live review prompts come from recorded field transitions and cannot establish why someone transferred a ticket.

## How it runs

The Lux layout hosts a reactive dashboard page and an incident replay widget. The SDK registers the experience at /aiux/ticket-time-machine/dashboard. The scoped .do page bundles the same Lux components for PDIs where the hosted Lux loader is missing. Use the .do address printed during setup. The hosted route depends on platform assets and could not be verified working on the development PDI. No global properties need to be changed.

This release targets fresh development installs. If you already deployed v1, keep your old project and generated identifiers. Avoid installing a fresh app over an existing scope.

## Try it on a personal developer instance

Use a disposable ServiceNow PDI with Lux available, SDK deployment access and an unused ticket-time-machine experience URL, Node 24.14.1 or newer in the Node 24 series and pnpm 10.34.6. The application uses ServiceNow Lux 23.41.7 and SDK 4.15.0. This portable version removes instance-specific sample shortcuts. The animated route in the LinkedIn video illustrates the handoffs. The installed app uses the replay player and time breakdown.

### 1. Get the source and run the tests

    git clone https://github.com/guptavarun9988/servicenow.git
    cd servicenow/ticket-time-machine
    pnpm install --frozen-lockfile
    pnpm test

On Windows use pnpm.cmd if PowerShell blocks the pnpm shim.

### 2. Connect to your own PDI

Replace dev123456 with your instance name. Use the SDK prompt for credentials. Check the alias and host before installing.

    pnpm exec now-sdk auth --add https://dev123456.service-now.com --type basic --alias mypdi
    pnpm exec now-sdk auth --list
    pnpm exec now-sdk query sys_properties --auth mypdi -q "name=glide.appcreator.company.code" -f "name,value"

Use your vendor prefix in place of x_12345 below. If the property returns only the company code, include the x_ prefix. Confirm the resulting scope is unused before installing a new app.

    pnpm exec now-sdk query sys_scope --auth mypdi -q "scope=x_12345_replay" -f "name,scope"
    pnpm exec now-sdk query sys_aix_experience --auth mypdi -q "url_suffix=ticket-time-machine" -f "title,url_suffix"
    node setup.mjs x_12345
    pnpm run build
    pnpm run deploy --auth mypdi

### 3. Open the app

Sign in and open the path printed by setup, for example https://dev123456.service-now.com/x_12345_replay_timeline.do with your host and prefix. Setup updates the local package, Lux manifest and component names for the selected scope. The three simulations require no incident imports. Keep the generated now.config.json and src/fluent directory together for updates on the same PDI. They are ignored by Git. Back them up privately before changing machines. Do not regenerate identifiers for an existing installation.

## Reading live results

Live Replay requires existing read access to incident and sys_audit. Group names, assignees, choice labels and SLA events depend on access to sys_user_group, sys_user, sys_choice and task_sla. Do not relax access rules for this demo. Use Scenario Replay if history is unavailable.

Live results use UTC calendar time. The app assumes standard incident states and separates time after final resolution from time to resolution. Same-team assignee changes stay visible in event history. Missing history can leave intervals unknown. The page flags detectable gaps but cannot prove the audit history is complete. An interval without tracked changes cannot establish inactivity.

For development and learning only. Review security, performance, custom state codes and retention before considering any wider use.
