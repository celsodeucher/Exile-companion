CREATE TABLE runs (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  archetype TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  selected INTEGER NOT NULL,
  data TEXT NOT NULL
);
--> statement-breakpoint
-- Copy the existing guide once. Leave the original three tables untouched.
INSERT INTO runs (id, name, archetype, selected, data)
SELECT 'dutchis', 'Dutchis', 'shadow', 0, json_object(
  'stage', CASE WHEN p.stage IN ('act1','act2','act3','act4','endgame') THEN p.stage ELSE 'act1' END,
  'charLevel', p.char_level,
  'doneSteps', json((SELECT json_group_array(step_key) FROM step_progress WHERE done=1)),
  'history', json('[]'), 'deaths', json('[]'),
  'current', CASE WHEN c.id IS NULL THEN NULL ELSE json_object(
    'at', coalesce(p.last_import_at, c.updated_at), 'source', 'legacy',
    'level', p.char_level,
    'stats', json_object('life',c.life,'mana',c.mana,'energyShield',c.energy_shield,
      'spirit',c.spirit,'spiritFree',c.spirit_free,'resFire',c.res_fire,
      'resCold',c.res_cold,'resLightning',c.res_lightning,'resChaos',c.res_chaos),
    'gems', json(CASE WHEN json_valid(c.gem_levels) AND substr(trim(c.gem_levels),1,1)='[' THEN c.gem_levels ELSE '[]' END),
    'gear', json('[]'), 'nodes', json('[]')
  ) END
) FROM (SELECT 1 AS id) seed
LEFT JOIN profile p ON p.id=seed.id LEFT JOIN character c ON c.id=seed.id;
