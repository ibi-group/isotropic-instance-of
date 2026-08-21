import _Error from 'isotropic-error';
import _mixinPrototypeChain from 'isotropic-mixin-prototype-chain';

const _defaultHasInstance = Function.prototype[Symbol.hasInstance];

export default (instance, ConstructorFunction) => {
    if (typeof ConstructorFunction !== 'function') {
        throw _Error({
            details: {
                ConstructorFunction,
                instance
            },
            message: 'ConstructorFunction must be a function',
            name: 'TypeError'
        });
    }

    const prototypeObject = ConstructorFunction.prototype;

    if (ConstructorFunction[Symbol.hasInstance] === _defaultHasInstance && (!prototypeObject || typeof prototypeObject !== 'function' && typeof prototypeObject !== 'object')) {
        throw _Error({
            details: {
                ConstructorFunction,
                instance
            },
            message: 'ConstructorFunction must have a prototype',
            name: 'TypeError'
        });
    }

    if (instance instanceof ConstructorFunction) {
        return true;
    }

    if (instance) {
        switch (typeof instance) {
            case 'function':
            case 'object':
                for (const object of _mixinPrototypeChain.fromPrototypeObject(Reflect.getPrototypeOf(instance))) {
                    if (object === prototypeObject) {
                        return true;
                    }
                }

                break;
        }
    }

    return false;
};
