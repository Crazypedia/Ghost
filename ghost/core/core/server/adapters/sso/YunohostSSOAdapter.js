const SSOBase = require('./SSOBase');

class YunohostSSOAdapter extends SSOBase {
    constructor(config) {
        super();
        this.header = (config && config.header) || 'Ynh-User-Email';
        this._models = null;
    }

    get models() {
        if (!this._models) {
            this._models = require('../../models');
        }
        return this._models;
    }

    async getRequestCredentials(req) {
        return req.get(this.header);
    }

    async getIdentityFromCredentials(credentials) {
        return credentials;
    }

    async getUserForIdentity(identity) {
        return await this.models.User.findOne({email: identity, status: 'active'});
    }
}

module.exports = YunohostSSOAdapter;
