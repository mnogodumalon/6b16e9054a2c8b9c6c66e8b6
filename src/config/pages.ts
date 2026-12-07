/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "entwuerfe-abstimmung": {
    "slug": "entwuerfe-abstimmung",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "subject",
        "entity": "entwuerfe_stadtpark",
        "parentRef": null,
        "mode": "all",
        "conditions": [],
        "maxRecords": null,
        "title": "titel",
        "body": [
          "planungsbuero",
          "kurzbeschreibung",
          "reihenfolge"
        ],
        "scopedByDoor": false
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "abstimmung_und_fragebogen",
        "fields": [
          {
            "key": "zweiter_favorit",
            "required": false,
            "pick": {
              "entity": "entwuerfe_stadtpark",
              "title": "titel"
            }
          },
          {
            "key": "nutzungshaeufigkeit",
            "required": true
          },
          {
            "key": "grund_nichtnutzung",
            "required": false,
            "when": {
              "field": "nutzungshaeufigkeit",
              "values": [
                "nie"
              ],
              "op": "in"
            }
          },
          {
            "key": "begleitung",
            "required": false
          },
          {
            "key": "altersgruppe_kinder",
            "required": false,
            "when": {
              "field": "begleitung",
              "values": [
                "mit_kindern"
              ],
              "op": "in"
            }
          },
          {
            "key": "wuensche",
            "required": false
          },
          {
            "key": "eigene_altersgruppe",
            "required": false
          },
          {
            "key": "postleitzahl",
            "required": false
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": "erster_favorit"
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "erster_favorit",
        "source": "entwuerfe_stadtpark"
      }
    ],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "entwuerfe_stadtpark": []
    },
    "choices": []
  },
  "zwischenstand": {
    "slug": "zwischenstand",
    "shape": "list",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "directory",
        "entity": "entwuerfe_stadtpark",
        "columns": [
          "titel",
          "planungsbuero",
          "reihenfolge"
        ],
        "title": "titel",
        "filterable": [],
        "searchable": [
          "titel",
          "planungsbuero"
        ],
        "geo": null
      },
      {
        "role": "display",
        "entity": "abstimmung_und_fragebogen",
        "columns": [
          "erster_favorit",
          "zweiter_favorit"
        ],
        "title": "erster_favorit",
        "sort": null,
        "refs": {
          "erster_favorit": {
            "entity": "entwuerfe_stadtpark",
            "title": "titel"
          },
          "zweiter_favorit": {
            "entity": "entwuerfe_stadtpark",
            "title": "titel"
          }
        }
      }
    ],
    "creates": [],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {}
  }
};
