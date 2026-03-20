# SPOG Dashboard - Deployment Checklist

## Pre-Deployment Verification

### ✅ Local Testing
- [ ] Start services with `docker-compose up -d`
- [ ] Generate sample data with `python sample_data/create_sample_data.py`
- [ ] Upload mapping.xlsx via API
- [ ] Upload incidents.xlsx via API
- [ ] Verify frontend loads at http://localhost:3000
- [ ] Verify backend API at http://localhost:8000/docs
- [ ] Test directorate drill-down navigation
- [ ] Verify status calculations are working
- [ ] Check auto-refresh after 60 seconds
- [ ] Test responsive design on mobile/tablet

### ✅ Code Quality
- [ ] All backend routes tested
- [ ] Frontend components render correctly
- [ ] No console errors in browser
- [ ] No Python errors in backend logs
- [ ] TypeScript compilation successful
- [ ] Docker images build successfully

## Production Environment Setup

### 1. Infrastructure Preparation
- [ ] Provision MongoDB instance (MongoDB Atlas or self-hosted)
- [ ] Set up Docker host (AWS EC2, Azure VM, or on-premises)
- [ ] Configure firewall rules (ports 3000, 8000, 27017)
- [ ] Set up SSL certificates for HTTPS
- [ ] Configure reverse proxy (Nginx/Traefik)
- [ ] Set up domain names (e.g., spog.company.com)

### 2. Environment Configuration
Create production `.env` file:
```bash
# Production MongoDB
MONGODB_URL=mongodb://your-mongo-host:27017
DATABASE_NAME=spog_production

# Production API URL
NEXT_PUBLIC_API_URL=https://api.spog.company.com

# CORS Origins
CORS_ORIGINS=["https://spog.company.com"]
```

### 3. Security Hardening
- [ ] Change default MongoDB credentials
- [ ] Enable MongoDB authentication
- [ ] Set up MongoDB SSL/TLS
- [ ] Configure API rate limiting
- [ ] Add authentication middleware (JWT/OAuth)
- [ ] Set up CORS properly
- [ ] Enable HTTPS only
- [ ] Set secure cookie flags
- [ ] Add API key for uploads
- [ ] Configure CSP headers

### 4. Monitoring Setup
- [ ] Set up application logging
- [ ] Configure log aggregation (ELK/Splunk)
- [ ] Set up health check monitoring
- [ ] Configure alerting (PagerDuty/Slack)
- [ ] Set up performance monitoring (New Relic/Datadog)
- [ ] Configure database monitoring
- [ ] Set up uptime monitoring

## Deployment Steps

### Option A: Docker Compose Deployment

1. **Copy files to production server**
```bash
scp -r "SPOG CURSOR" user@server:/opt/spog-dashboard
```

2. **Update docker-compose.yml for production**
```yaml
version: '3.8'
services:
  backend:
    restart: always
    environment:
      - MONGODB_URL=${MONGODB_URL}
  frontend:
    restart: always
    environment:
      - NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
```

3. **Deploy**
```bash
cd /opt/spog-dashboard
docker-compose -f docker-compose.prod.yml up -d
```

### Option B: Kubernetes Deployment

1. **Create Kubernetes manifests**
- [ ] Create ConfigMaps for environment variables
- [ ] Create Secrets for sensitive data
- [ ] Create Deployments for frontend/backend
- [ ] Create Services for networking
- [ ] Create Ingress for external access
- [ ] Create PersistentVolumes for MongoDB

2. **Deploy to cluster**
```bash
kubectl apply -f k8s/
```

### Option C: Cloud Platform Deployment

#### AWS
- [ ] Push images to ECR
- [ ] Deploy to ECS/EKS
- [ ] Set up RDS for MongoDB or use DocumentDB
- [ ] Configure ALB for load balancing
- [ ] Set up CloudWatch for monitoring

#### Azure
- [ ] Push images to ACR
- [ ] Deploy to AKS or App Service
- [ ] Use Azure Cosmos DB (MongoDB API)
- [ ] Configure Application Gateway
- [ ] Set up Azure Monitor

## Post-Deployment Verification

### Smoke Tests
- [ ] Frontend accessible via production URL
- [ ] Backend API responding at /health endpoint
- [ ] API documentation accessible at /docs
- [ ] MongoDB connection successful
- [ ] Status calculation scheduler running
- [ ] Upload endpoints working
- [ ] Charts and metrics displaying correctly

### Performance Tests
- [ ] Page load time < 3 seconds
- [ ] API response time < 500ms
- [ ] Database queries optimized
- [ ] No memory leaks
- [ ] CPU usage acceptable
- [ ] Auto-refresh working smoothly

### Security Tests
- [ ] HTTPS enforced
- [ ] CORS configured correctly
- [ ] No sensitive data in logs
- [ ] Authentication working (if implemented)
- [ ] Rate limiting active
- [ ] SQL injection protection (N/A for MongoDB)
- [ ] XSS protection enabled

## Data Migration

### Initial Data Load
1. **Prepare production data**
   - [ ] Export current system data to Excel
   - [ ] Format according to template
   - [ ] Validate data completeness

2. **Upload to production**
   - [ ] Upload hierarchy mapping
   - [ ] Upload historical incidents
   - [ ] Verify data integrity
   - [ ] Check status calculations

3. **Ongoing sync**
   - [ ] Set up automated data sync (if applicable)
   - [ ] Configure ServiceNow integration (Phase 2)
   - [ ] Schedule regular data updates

## Backup and Recovery

### Backup Strategy
- [ ] Configure MongoDB automated backups
- [ ] Set backup retention policy (30 days)
- [ ] Test backup restoration process
- [ ] Document recovery procedures
- [ ] Set up off-site backup storage

### Disaster Recovery
- [ ] Document RTO (Recovery Time Objective)
- [ ] Document RPO (Recovery Point Objective)
- [ ] Create disaster recovery runbook
- [ ] Test failover procedures
- [ ] Maintain backup infrastructure

## Maintenance Plan

### Regular Tasks
- [ ] **Daily**: Check application logs
- [ ] **Daily**: Monitor system health
- [ ] **Weekly**: Review incident data
- [ ] **Weekly**: Check disk space
- [ ] **Monthly**: Update dependencies
- [ ] **Monthly**: Review security patches
- [ ] **Quarterly**: Performance optimization
- [ ] **Quarterly**: Disaster recovery test

### Update Procedures
1. **Backend updates**
   ```bash
   docker-compose pull backend
   docker-compose up -d backend
   ```

2. **Frontend updates**
   ```bash
   docker-compose pull frontend
   docker-compose up -d frontend
   ```

3. **Database migrations**
   - Test in staging first
   - Backup before migration
   - Run migration scripts
   - Verify data integrity

## Rollback Plan

### If deployment fails:
1. **Immediate rollback**
   ```bash
   docker-compose down
   docker-compose -f docker-compose.backup.yml up -d
   ```

2. **Restore database**
   ```bash
   mongorestore --uri="mongodb://..." --archive=backup.archive
   ```

3. **Verify rollback**
   - [ ] Application accessible
   - [ ] Data intact
   - [ ] Services healthy

## Documentation Updates

### Post-Deployment
- [ ] Update production URLs in documentation
- [ ] Document production credentials (securely)
- [ ] Create user guide for end users
- [ ] Document troubleshooting procedures
- [ ] Update architecture diagrams
- [ ] Create operational runbook

## Training and Handover

### User Training
- [ ] Create user training materials
- [ ] Conduct training sessions
- [ ] Provide quick reference guide
- [ ] Set up support channel

### Operations Handover
- [ ] Document operational procedures
- [ ] Train operations team
- [ ] Provide access credentials
- [ ] Set up on-call rotation
- [ ] Create escalation matrix

## Go-Live Checklist

### Final Checks (Day Before)
- [ ] All smoke tests passing
- [ ] Monitoring configured
- [ ] Backups verified
- [ ] Team briefed
- [ ] Rollback plan ready
- [ ] Communication plan set

### Go-Live Day
- [ ] Deploy during maintenance window
- [ ] Monitor closely for first 2 hours
- [ ] Verify all functionality
- [ ] Check user feedback
- [ ] Document any issues
- [ ] Send go-live announcement

### Post Go-Live (Week 1)
- [ ] Daily health checks
- [ ] Monitor user adoption
- [ ] Collect feedback
- [ ] Address issues promptly
- [ ] Optimize based on usage patterns

## Success Criteria

✅ Application accessible 24/7
✅ Response time < 500ms
✅ Uptime > 99.9%
✅ Zero data loss
✅ Users trained and onboarded
✅ Monitoring and alerts active
✅ Backup and recovery tested

## Support Contacts

- **Development Team**: [Contact Info]
- **Operations Team**: [Contact Info]
- **Database Admin**: [Contact Info]
- **Security Team**: [Contact Info]
- **Management**: [Contact Info]

---

**Deployment Owner**: _________________
**Deployment Date**: _________________
**Sign-off**: _________________
