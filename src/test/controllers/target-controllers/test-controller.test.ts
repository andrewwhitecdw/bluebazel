import * as assert from 'assert';
import { TestController } from '../../../controllers/target-controllers/test-controller';

function makeTarget(action: string, runArgs: string[]) {
    return {
        action,
        bazelPath: '//pkg:target',
        getBazelArgs: () => ({ toString: () => '--nocache_test_results' }),
        getConfigArgs: () => ({ toString: () => '' }),
        getEnvVars: () => ({ toStringArray: () => [] }),
        getRunArgs: () => ({ toString: () => runArgs.join(' ') }),
    } as any;
}

describe('TestController', () => {
    const controller = new TestController(
        {} as any,
        { getExecutableCommand: () => 'bazel' } as any,
        {} as any,
        {} as any,
        {} as any
    );

    it('uses target.action so coverage is emitted instead of test', async () => {
        const cmd = await controller.getExecuteCommand(makeTarget('coverage', []));
        assert.ok(cmd!.includes('bazel coverage'), `command was: ${cmd}`);
        assert.ok(!cmd!.includes('bazel test'), `command was: ${cmd}`);
    });

    it('uses target.action for the default test action', async () => {
        const cmd = await controller.getExecuteCommand(makeTarget('test', []));
        assert.ok(cmd!.includes('bazel test'), `command was: ${cmd}`);
    });

    it('inserts -- before the target when test args are present', async () => {
        const cmd = await controller.getExecuteCommand(
            makeTarget('test', ['--test_arg=--foo'])
        );
        const dashIdx = cmd!.indexOf(' -- ');
        const targetIdx = cmd!.indexOf('//pkg:target');
        assert.ok(
            dashIdx !== -1 && dashIdx < targetIdx,
            `expected -- before target in: ${cmd}`
        );
        assert.ok(cmd!.includes('--test_arg=--foo'), `command was: ${cmd}`);
    });

    it('omits -- when there are no test args', async () => {
        const cmd = await controller.getExecuteCommand(makeTarget('test', []));
        assert.ok(
            !cmd!.includes(' -- '),
            `expected no -- separator in: ${cmd}`
        );
    });
