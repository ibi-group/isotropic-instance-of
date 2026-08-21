import _chai from 'isotropic-dev-dependencies/lib/chai.js';
import _instanceOf from '../lib/instance-of.js';
import _make from 'isotropic-make';
import _test from 'node:test';

const _A = _make('A', {}),
    _functionWithPrototype = prototypeObject => {
        const testFunction = function () {
            return null;
        };

        testFunction.prototype = prototypeObject;

        return testFunction;
    },
    _hasInstanceFunction = (() => {
        const testFunction = () => null;

        Object.defineProperty(testFunction, Symbol.hasInstance, {
            value: value => value === 'magic'
        });

        return testFunction;
    })(),
    _NestedMixin = _make('NestedMixin', {}),
    _SuperMixin = _make('SuperMixin', {}),
    _Unrelated = _make('Unrelated', {}),

    _B = _make('B', _A, {}),
    _Mixin = _make('Mixin', _SuperMixin, {}),
    _MixinWithMixin = _make('MixinWithMixin', [
        _NestedMixin
    ], {}),

    _C = _make('C', _B, {}),
    _Mixed = _make('Mixed', _B, [
        _Mixin,
        _MixinWithMixin
    ], {}),
    _MixedSubclass = _make('MixedSubclass', _Mixed, {});

_test.describe('instanceOf', () => {
    _test.it('should be a function', () => {
        _chai.expect(_instanceOf).to.be.a('function');
        _chai.expect(_instanceOf).to.have.property('length', 2);
    });

    _test.describe('inheritance', () => {
        _test.it('should recognize the constructor an object was made with', () => {
            _chai.expect(_instanceOf(_A(), _A)).to.be.true;
            _chai.expect(_instanceOf(_C(), _C)).to.be.true;
        });

        _test.it('should recognize ancestor constructors', () => {
            const c = _C();

            _chai.expect(_instanceOf(c, _B)).to.be.true;
            _chai.expect(_instanceOf(c, _A)).to.be.true;
        });

        _test.it('should not recognize descendant constructors', () => {
            _chai.expect(_instanceOf(_A(), _B)).to.be.false;
            _chai.expect(_instanceOf(_B(), _C)).to.be.false;
        });

        _test.it('should not recognize unrelated constructors', () => {
            _chai.expect(_instanceOf(_C(), _Unrelated)).to.be.false;
            _chai.expect(_instanceOf(_Unrelated(), _A)).to.be.false;
        });

        _test.it('should agree with instanceof for native classes', () => {
            class Collection extends Array {
            }

            const collection = new Collection();

            _chai.expect(_instanceOf(collection, Collection)).to.be.true;
            _chai.expect(_instanceOf(collection, Array)).to.be.true;
            _chai.expect(_instanceOf(collection, Object)).to.be.true;
            _chai.expect(_instanceOf([], Collection)).to.be.false;
        });

        _test.it('should recognize built in constructors', () => {
            _chai.expect(_instanceOf({}, Object)).to.be.true;
            _chai.expect(_instanceOf([], Array)).to.be.true;
            _chai.expect(_instanceOf([], Object)).to.be.true;
            _chai.expect(_instanceOf(() => null, Function)).to.be.true;
            _chai.expect(_instanceOf(new Map(), Map)).to.be.true;
            _chai.expect(_instanceOf({}, Array)).to.be.false;
        });
    });

    _test.describe('mixins', () => {
        _test.it('should recognize a mixin that instanceof does not', () => {
            const mixed = _Mixed();

            _chai.expect(mixed instanceof _Mixin).to.be.false;
            _chai.expect(_instanceOf(mixed, _Mixin)).to.be.true;
        });

        _test.it('should recognize every mixin of the constructor', () => {
            const mixed = _Mixed();

            _chai.expect(_instanceOf(mixed, _Mixin)).to.be.true;
            _chai.expect(_instanceOf(mixed, _MixinWithMixin)).to.be.true;
        });

        _test.it('should recognize the ancestors of a mixin', () => {
            _chai.expect(_instanceOf(_Mixed(), _SuperMixin)).to.be.true;
        });

        _test.it('should recognize the mixins of a mixin', () => {
            _chai.expect(_instanceOf(_Mixed(), _NestedMixin)).to.be.true;
        });

        _test.it('should recognize mixins inherited through the prototype chain', () => {
            const mixedSubclass = _MixedSubclass();

            _chai.expect(_instanceOf(mixedSubclass, _MixedSubclass)).to.be.true;
            _chai.expect(_instanceOf(mixedSubclass, _Mixed)).to.be.true;
            _chai.expect(_instanceOf(mixedSubclass, _Mixin)).to.be.true;
            _chai.expect(_instanceOf(mixedSubclass, _NestedMixin)).to.be.true;
        });

        _test.it('should still recognize the inheritance of a constructor that has mixins', () => {
            const mixed = _Mixed();

            _chai.expect(_instanceOf(mixed, _Mixed)).to.be.true;
            _chai.expect(_instanceOf(mixed, _B)).to.be.true;
            _chai.expect(_instanceOf(mixed, _A)).to.be.true;
        });

        _test.it('should not recognize constructors that are not mixed in', () => {
            _chai.expect(_instanceOf(_Mixed(), _Unrelated)).to.be.false;
            _chai.expect(_instanceOf(_Mixed(), _C)).to.be.false;
        });

        _test.it('should not recognize a mixin of an unrelated constructor', () => {
            _chai.expect(_instanceOf(_C(), _Mixin)).to.be.false;
            _chai.expect(_instanceOf(_A(), _NestedMixin)).to.be.false;
        });
    });

    _test.describe('non object instances', () => {
        _test.it('should return false for primitives', () => {
            for (const instance of [
                '',
                'string',
                0,
                1,
                0n,
                1n,
                false,
                true,
                Symbol('symbol')
            ]) {
                _chai.expect(_instanceOf(instance, Object)).to.be.false;
            }
        });

        _test.it('should return false for null and undefined', () => {
            _chai.expect(_instanceOf(null, Object)).to.be.false;
            _chai.expect(_instanceOf(void null, Object)).to.be.false;
        });

        _test.it('should return false for an object with a null prototype', () => {
            _chai.expect(_instanceOf(Object.create(null), Object)).to.be.false;
        });

        _test.it('should accept a function as the instance', () => {
            _chai.expect(_instanceOf(_Mixed, Function)).to.be.true;
            _chai.expect(_instanceOf(() => null, _A)).to.be.false;
        });
    });

    _test.describe('invalid ConstructorFunction', () => {
        _test.it('should throw a TypeError', () => {
            for (const ConstructorFunction of [
                void null,
                null,
                0,
                'A',
                true,
                Symbol('A'),
                {},
                [],
                _A()
            ]) {
                let error = null;

                try {
                    _instanceOf({}, ConstructorFunction);
                } catch (caughtError) {
                    error = caughtError;
                    // This should be written using chai's `throw` assertion but when I do that, c8 doesn't register the lines covered for some reason.
                }

                _chai.expect(error).to.not.be.null;
                _chai.expect(error).to.have.property('name', 'TypeError');
                _chai.expect(error).to.have.property('message', 'ConstructorFunction must be a function');
                _chai.expect(error).to.have.property('details').that.has.property('ConstructorFunction', ConstructorFunction);
            }
        });

        _test.it('should include the instance in the error details', () => {
            const instance = {};

            let error = null;

            try {
                _instanceOf(instance, null);
            } catch (caughtError) {
                error = caughtError;
                // This should be written using chai's `throw` assertion but when I do that, c8 doesn't register the lines covered for some reason.
            }

            _chai.expect(error).to.have.property('details').that.has.property('instance', instance);
        });

        _test.it('should throw even when the instance is not an object', () => {
            let error = null;

            try {
                _instanceOf('string', 'A');
            } catch (caughtError) {
                error = caughtError;
                // This should be written using chai's `throw` assertion but when I do that, c8 doesn't register the lines covered for some reason.
            }

            _chai.expect(error).to.have.property('name', 'TypeError');
        });

        _test.it('should throw a TypeError when the function has no prototype', () => {
            for (const ConstructorFunction of [
                () => null,
                {}.toString,
                _functionWithPrototype(null),
                _functionWithPrototype(void null),
                _functionWithPrototype('prototype'),
                _functionWithPrototype(0)
            ]) {
                let error = null;

                try {
                    _instanceOf({}, ConstructorFunction);
                } catch (caughtError) {
                    error = caughtError;
                    // This should be written using chai's `throw` assertion but when I do that, c8 doesn't register the lines covered for some reason.
                }

                _chai.expect(error).to.not.be.null;
                _chai.expect(error).to.have.property('name', 'TypeError');
                _chai.expect(error).to.have.property('message', 'ConstructorFunction must have a prototype');
                _chai.expect(error).to.have.property('details').that.has.property('ConstructorFunction', ConstructorFunction);
            }
        });

        _test.it('should accept a function whose prototype is a function', () => {
            const ConstructorFunction = _functionWithPrototype(() => null);

            _chai.expect(_instanceOf(Object.create(ConstructorFunction.prototype), ConstructorFunction)).to.be.true;
            _chai.expect(_instanceOf({}, ConstructorFunction)).to.be.false;
        });
    });

    _test.describe('Symbol.hasInstance', () => {
        _test.it('should defer to a custom Symbol.hasInstance method', () => {
            _chai.expect(_instanceOf('magic', _hasInstanceFunction)).to.be.true;
            _chai.expect(_instanceOf('mundane', _hasInstanceFunction)).to.be.false;
            _chai.expect(_instanceOf({}, _hasInstanceFunction)).to.be.false;
        });
    });
});
