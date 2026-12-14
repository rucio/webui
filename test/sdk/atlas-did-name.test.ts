import { getAtlasAmiTags, getAtlasPandaTaskId, parseAtlasDIDName, parseAtlasDIDScope, parseAtlasVersion } from '@/lib/core/utils/atlas-did-name';

const DATA_RAW = 'data25_13p6TeV.00499912.physics_TLA.merge.RAW';
const DATA_AOD = 'data22_13p6TeV.00437756.physics_Main.merge.AOD.r15869_p6304_tid40703687_00';
const MC_EVNT = 'mc23_5p36TeV.801664.Py8_gammajet_direct_DP17_35_FullSW.merge.EVNT.e8514_e8528_tid44601789_00';
const MC_DAOD = 'mc20_13TeV.830072.H7EG_jetjet_Lund_JZ1.deriv.DAOD_PHYS.e8419_s3681_r13167_r13146_p5855_tid34870879_00';
const VALID_AOD = 'valid1.123456.ParticleGun_single_mu.recon.AOD.e1234_s5678_tid12345678_00';
const DATA_FILE = 'data26_hi.00523138.physics_HardProbes.merge.AOD.f1723_m2281._lb0490._0003.1';
const USER_EMBEDDED = 'user.jdoe.mc23_13p6TeV.601229.x.deriv.DAOD_PHYS.e8514_tid123_00';
const GROUP_EMBEDDED = 'group.phys-higgs.some.analysis.v1';
const COND_NAME = 'cond09_mc.000029.gen.COND';

describe('parseAtlasDIDName', () => {
    it('parses a data name without Version', () => {
        expect(parseAtlasDIDName(DATA_RAW)).toEqual({
            scheme: 'data',
            project: 'data25_13p6TeV',
            runNumber: '00499912',
            streamName: 'physics_TLA',
            prodStep: 'merge',
            dataType: 'RAW',
        });
    });

    it('parses a data name with AMI tags and a PanDA task', () => {
        expect(parseAtlasDIDName(DATA_AOD)).toEqual({
            scheme: 'data',
            project: 'data22_13p6TeV',
            runNumber: '00437756',
            streamName: 'physics_Main',
            prodStep: 'merge',
            dataType: 'AOD',
            version: { value: 'r15869_p6304', amiTags: ['r15869', 'p6304'], pandaTaskId: '40703687' },
        });
    });

    it('parses an mc name', () => {
        expect(parseAtlasDIDName(MC_DAOD)).toEqual({
            scheme: 'mc',
            project: 'mc20_13TeV',
            datasetNumber: '830072',
            physicsShort: 'H7EG_jetjet_Lund_JZ1',
            prodStep: 'deriv',
            dataType: 'DAOD_PHYS',
            version: { value: 'e8419_s3681_r13167_r13146_p5855', amiTags: ['e8419', 's3681', 'r13167', 'r13146', 'p5855'], pandaTaskId: '34870879' },
        });
    });

    it('parses a valid name as its own scheme', () => {
        expect(parseAtlasDIDName(VALID_AOD)).toEqual({
            scheme: 'valid',
            project: 'valid1',
            datasetNumber: '123456',
            physicsShort: 'ParticleGun_single_mu',
            prodStep: 'recon',
            dataType: 'AOD',
            version: { value: 'e1234_s5678', amiTags: ['e1234', 's5678'], pandaTaskId: '12345678' },
        });
    });

    it('ignores suffix fields after Version on files named after their dataset', () => {
        expect(parseAtlasDIDName(DATA_FILE)).toEqual({
            scheme: 'data',
            project: 'data26_hi',
            runNumber: '00523138',
            streamName: 'physics_HardProbes',
            prodStep: 'merge',
            dataType: 'AOD',
            version: { value: 'f1723_m2281', amiTags: ['f1723', 'm2281'] },
        });
    });

    it('parses cond names', () => {
        expect(parseAtlasDIDName(COND_NAME)).toEqual({
            scheme: 'cond',
            project: 'cond09_mc',
            internalCondNumber: '000029',
            shortComment: 'gen',
        });
    });

    it('keeps only the user name for user datasets, even with an embedded official name', () => {
        expect(parseAtlasDIDName(USER_EMBEDDED)).toEqual({ scheme: 'user', userName: 'jdoe' });
    });

    it('keeps only the group name for group datasets', () => {
        expect(parseAtlasDIDName(GROUP_EMBEDDED)).toEqual({ scheme: 'group', groupName: 'phys-higgs' });
    });

    it.each<[string, string, string, string]>([
        ['DAOD_LLP1.47616532._000665.pool.root.1', 'DAOD_LLP1', '47616532', '000665'],
        ['HITS.51810356._018000.pool.root.1', 'HITS', '51810356', '018000'],
        ['RDO.26849407._021658.pool.root.1', 'RDO', '26849407', '021658'],
        ['log.47616532._000665.job.log.tgz.1', 'log', '47616532', '000665'],
    ])('parses file name %s', (name, dataType, pandaTaskId, jobNumber) => {
        expect(parseAtlasDIDName(name)).toEqual({ scheme: 'file', dataType, pandaTaskId, jobNumber });
    });

    it.each([
        'step14.87488.47741.recon.ESD.70640.58365',
        'data25_13p6TeV.00499912.physics_TLA.merge',
        'cond09_mc.000029.gen.OTHER',
        'a.f1723.b.f1723_m2281',
        'Log.1234._000001.x',
        'HITS.abc._000001.pool.root.1',
        'user',
        'user.',
        'test.file.1',
        '',
    ])('returns null for %p', name => {
        expect(parseAtlasDIDName(name)).toBeNull();
    });
});

describe('parseAtlasDIDName: review regressions', () => {
    it.each([
        // Period containers: runNumber is not a run number, grp18_v01_p6479 is not an AMI Version
        'data18_13TeV.periodAllYear.physics_Main.PhysCont.DAOD_PHYSLITE.grp18_v01_p6479',
        'mc16_13TeV.notANumber.Foo.deriv.DAOD_PHYS.e1_v01',
    ])('does not treat %s as a production name', name => {
        expect(parseAtlasDIDName(name)).toBeNull();
        expect(getAtlasAmiTags(name)).toEqual([]);
    });

    it('ignores one trailing slash on legacy container names', () => {
        expect(getAtlasAmiTags('mc23_13p6TeV.601229.X.deriv.DAOD_PHYS.e8514_s4162_r15540_p6266/')).toEqual(['e8514', 's4162', 'r15540', 'p6266']);
        expect(getAtlasAmiTags('mc16_13TeV.410470.X.simul.HITS.e6337_s3126/')).toEqual(['e6337', 's3126']);
        expect(getAtlasPandaTaskId('mc16_13TeV.410470.X.simul.HITS.e6337_s3126_tid123_00/')).toBe('123');
    });
});

describe('parseAtlasDIDScope', () => {
    it('extracts scope for data', () => {
        expect(parseAtlasDIDScope(DATA_RAW)).toBe('data25_13p6TeV');
        expect(parseAtlasDIDScope(DATA_AOD)).toBe('data22_13p6TeV');
    });
    it('extracts scope for mc and valid', () => {
        expect(parseAtlasDIDScope(MC_EVNT)).toBe('mc23_5p36TeV');
        expect(parseAtlasDIDScope(MC_DAOD)).toBe('mc20_13TeV');
        expect(parseAtlasDIDScope(VALID_AOD)).toBe('valid1');
    });
    it('extracts scope for cond names', () => {
        expect(parseAtlasDIDScope(COND_NAME)).toBe('cond09_mc');
    });
    it('extracts scope for users and groups', () => {
        expect(parseAtlasDIDScope(USER_EMBEDDED)).toBe('user.jdoe');
        expect(parseAtlasDIDScope(GROUP_EMBEDDED)).toBe('group.phys-higgs');
    });
    it.each([
        'DAOD_LLP1.47616532._000665.pool.root.1',
        'HITS.51810356._018000.pool.root.1',
        'RDO.26849407._021658.pool.root.1',
        'log.47616532._000665.job.log.tgz.1',
    ])('returns user name as scope for file %s', file => {
        const userName = 'root';
        expect(parseAtlasDIDScope(file, userName)).toBe('user.' + userName);
    });
});

describe('getAtlasAmiTags (AMITagsRow input)', () => {
    it.each<[string, string[]]>([
        ['data26_hi.00523138.physics_HardProbes.merge.AOD.f1723_m2281._lb0490._0003.1', ['f1723', 'm2281']],
        ['data22_13p6TeV.00437756.physics_Main.merge.AOD.r15869_p6304_tid40703687_00', ['r15869', 'p6304']],
        [
            'mc23_13p6TeV.601229.PhPy8EG_A14_ttbar_hdamp258p75_SingleLep.deriv.DAOD_PHYS.e8514_s4162_r15540_p6266',
            ['e8514', 's4162', 'r15540', 'p6266'],
        ],
        ['data25_13p6TeV.00499912.physics_TLA.merge.RAW', []],
        ['step14.87488.47741.recon.ESD.70640.58365', []],
        ['DAOD_LLP1.47616532._000665.pool.root.1', []],
        ['user.jdoe.mc23_13p6TeV.601229.x.deriv.DAOD_PHYS.e8514_s4162', []],
        ['user.jdoe.mytest.v1', []],
        // Not an ATLAS name: tags are only read from the Version field now
        ['a.f1723.b.f1723_m2281', []],
        ['', []],
    ])('%s -> %j', (name, expected) => {
        expect(getAtlasAmiTags(name)).toEqual(expected);
    });
});

describe('parseAtlasVersion', () => {
    it('splits AMI tags from the PanDA suffix and drops the retry counter', () => {
        expect(parseAtlasVersion('e8514_e8528_tid44601789_00')).toEqual({
            value: 'e8514_e8528',
            amiTags: ['e8514', 'e8528'],
            pandaTaskId: '44601789',
        });
    });
    it('handles a task-only Version', () => {
        expect(parseAtlasVersion('tid123_00')).toEqual({ value: '', amiTags: [], pandaTaskId: '123' });
    });
    it('de-duplicates tags in order', () => {
        expect(parseAtlasVersion('r1_r1_p2')).toEqual({ value: 'r1_r1_p2', amiTags: ['r1', 'p2'] });
    });
    it('keeps non-tag tokens in value but not in amiTags', () => {
        expect(parseAtlasVersion('r15869_abc')).toEqual({ value: 'r15869_abc', amiTags: ['r15869'] });
    });
    it('is undefined for suffix fields and empty input', () => {
        expect(parseAtlasVersion('_lb0490')).toBeUndefined();
        expect(parseAtlasVersion('')).toBeUndefined();
    });
});

describe('getters', () => {
    it('getAtlasAmiTags reads the Version field only', () => {
        expect(getAtlasAmiTags(MC_DAOD)).toEqual(['e8419', 's3681', 'r13167', 'r13146', 'p5855']);
        expect(getAtlasAmiTags(DATA_RAW)).toEqual([]);
        expect(getAtlasAmiTags(USER_EMBEDDED)).toEqual([]);
        expect(getAtlasAmiTags('DAOD_LLP1.47616532._000665.pool.root.1')).toEqual([]);
    });
    it('getAtlasPandaTaskId reads Version or the file task field', () => {
        expect(getAtlasPandaTaskId(MC_EVNT)).toBe('44601789');
        expect(getAtlasPandaTaskId('HITS.51810356._018000.pool.root.1')).toBe('51810356');
        expect(getAtlasPandaTaskId(DATA_FILE)).toBeUndefined();
        expect(getAtlasPandaTaskId(COND_NAME)).toBeUndefined();
        expect(getAtlasPandaTaskId(USER_EMBEDDED)).toBeUndefined();
    });
});
