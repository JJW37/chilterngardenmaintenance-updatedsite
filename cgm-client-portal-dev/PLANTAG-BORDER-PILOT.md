# Plantag border prototype

Runs only on the isolated Plantag diary Preview. With no PLANTAG_BORDERS binding it uses two explicit dummy bed inventories, scoped to the same dummy household and garden as the diary. Never fill the public QR page or this demo with real client records.

## Optional Workers KV binding

Create a **dedicated private Preview namespace**, bind it as PLANTAG_BORDERS only in this branch, then import the example key/value pairs below. Keys and values are namespaced separately so several tags can share one bed. The worker checks the bed gardenId against the authenticated D1 tag/garden relationship before returning any inventory. A missing or mismatched KV record returns no bed, rather than falling back to dummy data when the binding exists.

    tag:CGM-LAV-001 -> {"bedKey":"amersham-demo-sunny"}
    bed:amersham-demo-sunny -> {"gardenId":91,"title":"Amersham sunny border","light":"sun","drainage":"free","plants":["lavender","alliums","rosemary"]}

The worker calculates approximate early/late flowering coverage from selected Chiltern Plant Library profiles. Repeat bloom is flagged as possible, not typical. A "request next visit" click writes one pending-review row in plantag_pilot_border_requests in the dummy-only D1 database. It does not send an email, schedule work, change the inventory, or authorize a purchase. Household membership, active maintenance, valid session and suggestion are checked on save. Duplicate requests for the same bed and plant reuse the saved row. A future production release needs an approved staff review workflow, migration, dedicated private KV data and real client permission.
