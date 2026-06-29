const should = require('chai').should();
const sinon = require('sinon');
const YunohostSSOAdapter = require('../../../../../core/server/adapters/sso/YunohostSSOAdapter');

describe('YunohostSSOAdapter', function () {
    afterEach(function () {
        sinon.restore();
    });

    it('should use default header if not provided', function () {
        const adapter = new YunohostSSOAdapter();
        adapter.header.should.equal('Ynh-User-Email');
    });

    it('should use provided header from config', function () {
        const adapter = new YunohostSSOAdapter({header: 'X-Remote-User'});
        adapter.header.should.equal('X-Remote-User');
    });

    it('getRequestCredentials should extract header value', async function () {
        const adapter = new YunohostSSOAdapter({header: 'X-Test-User'});
        const req = {
            get: sinon.stub().withArgs('X-Test-User').returns('test@example.com')
        };

        const credentials = await adapter.getRequestCredentials(req);
        credentials.should.equal('test@example.com');
    });

    it('getIdentityFromCredentials should return identity', async function () {
        const adapter = new YunohostSSOAdapter();
        const identity = await adapter.getIdentityFromCredentials('test@example.com');
        identity.should.equal('test@example.com');
    });

    it('getUserForIdentity should find active user by email', async function () {
        const adapter = new YunohostSSOAdapter();
        const userStub = {id: 'user-id', email: 'test@example.com'};

        // Mock models.User.findOne without requiring models at top level
        const findOneStub = sinon.stub();
        findOneStub.resolves(userStub);

        sinon.stub(adapter, 'models').get(() => ({
            User: {
                findOne: findOneStub
            }
        }));

        const user = await adapter.getUserForIdentity('test@example.com');

        findOneStub.calledWith({email: 'test@example.com', status: 'active'}).should.be.true();
        user.should.equal(userStub);
    });
});
