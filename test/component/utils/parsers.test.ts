import { parseDIDPattern, SCOPE_DELIMITER } from '@/component-library/features/utils/parsers';

const DATA_RAW = 'data25_13p6TeV.00499912.physics_TLA.merge.RAW';
const DATA_AOD = 'data22_13p6TeV.00437756.physics_Main.merge.AOD.r15869_p6304_tid40703687_00';
const MC_EVNT = 'mc23_5p36TeV.801664.Py8_gammajet_direct_DP17_35_FullSW.merge.EVNT.e8514_e8528_tid44601789_00';
const MC_DAOD = 'mc20_13TeV.830072.H7EG_jetjet_Lund_JZ1.deriv.DAOD_PHYS.e8419_s3681_r13167_r13146_p5855_tid34870879_00';
const VALID_AOD = 'valid1.123456.ParticleGun_single_mu.recon.AOD.e1234_s5678_tid12345678_00';
const USER_EMBEDDED = 'user.jdoe.mc23_13p6TeV.601229.x.deriv.DAOD_PHYS.e8514_tid123_00';
const GROUP_EMBEDDED = 'group.phys-higgs.some.analysis.v1';
const COND_NAME = 'cond09_mc.000029.gen.COND';

describe('Parsers', () => {
    describe('parseDIDPattern', () => {
        describe('parse normal patterns', () => {
            it.each(['scope:name', 'test:dataset1', 'test:*', '*:*'])('parse %s', scopeAndName => {
                const patternParts = scopeAndName.split(SCOPE_DELIMITER);
                const scope = patternParts[0];
                const name = patternParts[1];
                expect(parseDIDPattern(scopeAndName)).toMatchObject({ scope: scope, name: name });
            });
            it.each(['scope:name:secondName', 'scope:::::'])('stores all of %s additional delimiters in name', scopeAndName => {
                const { name } = parseDIDPattern(scopeAndName);
                expect(name).toContain(SCOPE_DELIMITER);
            });
            it.each(['scope:', ':name', ':'])('scope, name or both of them are null for %s pattern', scopeAndName => {
                const parsed = parseDIDPattern(scopeAndName);
                expect(Object.values(parsed)).toContain(null);
            });
            it.each([null, undefined])('returns null scope and name for %s', scopeAndName => {
                expect(parseDIDPattern(scopeAndName)).toEqual({ scope: null, name: null });
            });
        });

        describe('parse ATLAS DID patterns', () => {
            it.each(['scope:name', 'test:dataset1', 'test:*', '*:*'])('still works with standard pattern %s', scopeAndName => {
                const patternParts = scopeAndName.split(SCOPE_DELIMITER);
                const scope = patternParts[0];
                const name = patternParts[1];
                expect(parseDIDPattern(scopeAndName, undefined, true)).toMatchObject({ scope: scope, name: name });
            });
            it.each([
                [DATA_RAW, 'data25_13p6TeV'],
                [DATA_AOD, 'data22_13p6TeV'],
                [MC_EVNT, 'mc23_5p36TeV'],
                [MC_DAOD, 'mc20_13TeV'],
                [VALID_AOD, 'valid1'],
                [USER_EMBEDDED, 'user.jdoe'],
                [GROUP_EMBEDDED, 'group.phys-higgs'],
                [COND_NAME, 'cond09_mc'],
            ])('parses typical ATLAS names like %s', (name, expectedScope) => {
                expect(parseDIDPattern(name, undefined, true)).toMatchObject({ scope: expectedScope, name: name });
            });
            it.each(['just-name', 'anything-abcdefghjijklmnopqrstuvwxyz'])(
                'sets whole pattern as name when ATLAS naming convention used for %s',
                name => {
                    expect(parseDIDPattern(name, undefined, true)).toMatchObject({ scope: null, name: name.replace(':', '') });
                },
            );
            it.each([
                'data25_13p6TeV.physics_TLA.merge.RAW',
                'jdoe.mc23_13p6TeV.601229.x.deriv.DAOD_PHYS.e8514_tid123_00',
                'vali1.123456.ParticleGun_single_mu.recon.AOD.e1234_s5678_tid12345678_00',
                'cond09_mc.000029.gen.CON',
            ])('returns null scope for unproperly named data', name => {
                expect(parseDIDPattern(name, undefined, true)).toMatchObject({ scope: null, name: name });
            });
            it.each([
                'DAOD_LLP1.47616532._000665.pool.root.1',
                'HITS.51810356._018000.pool.root.1',
                'RDO.26849407._021658.pool.root.1',
                'log.47616532._000665.job.log.tgz.1',
            ])('sets user name as scope for ATLAS name %s and null when user name is not specified', name => {
                const userName = 'root';
                expect(parseDIDPattern(name, userName, true)).toMatchObject({ scope: 'user.' + userName, name: name });
                expect(parseDIDPattern(name, undefined, true)).toMatchObject({ scope: null, name: name });
            });
        });
    });
});
