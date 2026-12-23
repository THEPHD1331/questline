export type Tier = [string, Record<string, string[]>];

export const java: Tier[] = [
  ['Core Java', {
    'Syntax & types': ['Primitives vs wrappers', 'Casting', 'Control flow'],
    OOP: ['Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction', 'Interfaces vs abstract classes'],
    Strings: ['Immutability', 'String pool', 'StringBuilder', 'StringBuffer'],
    Exceptions: ['Checked vs unchecked', 'Try-with-resources', 'Custom exceptions'],
  }],
  ['Intermediate Java', {
    Collections: ['ArrayList vs LinkedList', 'HashMap internals', 'HashSet', 'TreeMap', 'ConcurrentHashMap'],
    Generics: ['Type safety', 'Wildcards', 'Type erasure'],
    'Java 8 functional programming': ['Lambdas', 'Functional interfaces', 'Optional', 'Streams API'],
    'Date and time API': ['LocalDate', 'LocalTime', 'YearMonth', 'DateTimeFormatter'],
  }],
  ['Advanced Java', {
    Concurrency: ['Thread lifecycle', 'synchronized', 'volatile', 'ReentrantLock', 'ExecutorService', 'CompletableFuture'],
    'JVM internals': ['Stack vs heap', 'Classloaders', 'Garbage collection algorithms'],
    'Design patterns': ['Singleton', 'Factory', 'Builder', 'Strategy', 'Observer'],
    'Modern Java 17 & 21': ['Records', 'Sealed classes', 'Pattern matching', 'Virtual threads'],
  }],
  ['Ecosystem & backend', {
    'Build & test': ['Maven', 'Gradle', 'JUnit 5', 'Mockito'],
    'Data access': ['JDBC', 'HikariCP', 'Hibernate & JPA'],
    'Spring Boot': ['IoC & dependency injection', 'REST APIs', '@Async', 'Spring Security'],
  }],
  ['Microservices foundations', {
    Communication: ['REST', 'gRPC', 'OpenFeign', 'Kafka', 'RabbitMQ'],
    'Routing & discovery': ['API gateway', 'Service discovery with Eureka', 'Spring Cloud Config'],
    'Distributed data': ['Database per service', 'Saga pattern', 'CQRS', 'Outbox pattern'],
  }],
  ['Resilience & traffic', {
    'Rate limiting': ['Token bucket', 'Leaky bucket', 'Sliding window', 'Redis', 'Bucket4j'],
    'Fault tolerance': ['Circuit breaker states', 'Retries & backoff', 'Bulkhead', 'Resilience4j'],
    'Load balancing': ['Round robin', 'Least connections', 'Consistent hashing'],
    Caching: ['Cache aside', 'Write through', 'Write behind', 'LRU & LFU eviction', 'Cache stampede', 'Redis'],
  }],
  ['Distributed theory & operations', {
    'Distributed theory': ['CAP theorem', 'PACELC', 'Eventual consistency', 'Raft & Paxos', 'Distributed locks with Redlock'],
    Reliability: ['Idempotency keys', 'Distributed transactions'],
    Observability: ['OpenTelemetry tracing', 'Centralized logging with ELK', 'Prometheus & Grafana'],
    Deployment: ['Docker', 'Kubernetes'],
  }],
];

export const database: Tier[] = [
  ['Relational foundations', {
    'Core concepts': ['Tables, rows & columns', 'Primary & foreign keys', 'Constraints', 'Data types'],
    'Basic SQL': ['DDL, DML, DCL & TCL', 'SELECT, WHERE & ORDER BY', 'Aggregate functions', 'GROUP BY & HAVING'],
    'Joins & subqueries': ['INNER, LEFT, RIGHT & FULL joins', 'Self joins', 'Subqueries', 'CTEs with WITH'],
    'Schema design': ['Normalization through 1NF, 2NF, 3NF & BCNF', 'Denormalization', 'ER modeling'],
  }],
  ['Intermediate SQL', {
    Indexing: ['B-tree indexes', 'Composite indexes', 'Covering indexes', 'Index selectivity', 'When not to index'],
    'Transactions & ACID': ['Atomicity', 'Consistency', 'Isolation', 'Durability', 'COMMIT, ROLLBACK & SAVEPOINT'],
    'Concurrency & isolation': ['Read uncommitted', 'Read committed', 'Repeatable read', 'Serializable', 'Dirty, phantom & nonrepeatable reads', 'MVCC', 'Optimistic vs pessimistic locking'],
    'Advanced SQL': ['Window functions with ROW_NUMBER, RANK, LAG & LEAD', 'Views', 'Materialized views', 'Stored procedures & triggers'],
  }],
  ['SQL performance & scaling', {
    'Query optimization': ['EXPLAIN ANALYZE', 'Execution plans', 'Query tuning', 'N+1 problem'],
    'Partitioning & sharding': ['Horizontal vs vertical partitioning', 'Sharding keys', 'Cross-shard joins'],
    'Replication & high availability': ['Primary/replica (master/slave)', 'Sync vs async replication', 'Failover', 'Read replicas'],
    'Connection management': ['Connection pooling', 'HikariCP', 'PgBouncer'],
  }],
  ['NoSQL foundations', {
    'NoSQL paradigms': ['SQL vs NoSQL tradeoffs', 'BASE vs ACID', 'Schema on read vs write'],
    'Key-value stores': ['O(1) lookups', 'TTL', 'Session caching', 'Redis', 'DynamoDB'],
    'Document stores': ['BSON & JSON modeling', 'Embedding vs referencing', 'Aggregation pipelines', 'MongoDB'],
    'Wide-column stores': ['Partition key & clustering column', 'Column families', 'Write-heavy workloads', 'Cassandra', 'HBase'],
    'Graph databases': ['Nodes, edges & properties', 'Graph traversal', 'Recommendation engines', 'Neo4j'],
  }],
  ['Advanced data architecture', {
    'Storage engines': ['B-trees vs LSM trees', 'Write-ahead log (WAL)', 'SSTables', 'Compaction', 'Bloom filters'],
    'Distributed database concepts': ['Consistent hashing', 'Vector clocks', 'Quorum reads & writes (R, W, N)', 'Leaderless replication'],
    'Specialized engines': ['Full-text search with Elasticsearch', 'Time series with InfluxDB & TimescaleDB', 'Vector databases, embeddings & RAG'],
    'Data pipelines & patterns': ['Change data capture (CDC) with Debezium', 'Dual writes', 'Polyglot persistence'],
  }],
];

